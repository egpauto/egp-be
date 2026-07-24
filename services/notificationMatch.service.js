const User = require("../models/User");
const Notification = require("../models/Notification");
const Department = require("../models/Department");
const TenderCategory = require("../models/TenderCategory");
const { emitToUser } = require("../socket");
const { sendPushToExternalIds } = require("./oneSignal.service");

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");

const splitValues = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.flatMap(splitValues);

  return String(value)
    .split(/[;,|/\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const uniqueValues = (values) => [...new Set(values.filter(Boolean))];

const valuesMatch = (leftValues, rightValues) => {
  const left = uniqueValues(leftValues.map(normalize).filter(Boolean));
  const right = uniqueValues(rightValues.map(normalize).filter(Boolean));

  for (const l of left) {
    for (const r of right) {
      if (l === r) return true;

      // Permit meaningful partial matches for long names, e.g. a saved short/common
      // category appearing inside a longer tender category string.
      if (l.length >= 4 && r.includes(l)) return true;
      if (r.length >= 4 && l.includes(r)) return true;
    }
  }

  return false;
};

const getTenderDepartmentValues = (tender) =>
  uniqueValues([
    tender.department,
    tender.organization,
    tender.ministry,
    tender.procuringEntityName,
    tender.officialDesignation,
    tender.LtmLicenseNameCode,
  ].flatMap(splitValues));

const getTenderCategoryValues = (tender) => {
  const categoryValues = [
    tender.tenderCategory,
    tender.selectedTenderCategory,
    tender.tender_subCategories,
  ].flatMap(splitValues);

  if (Array.isArray(tender.tenderCategories)) {
    for (const item of tender.tenderCategories) {
      categoryValues.push(...splitValues(item?.subCategory));
      categoryValues.push(...splitValues(item?.value));
    }
  }

  return uniqueValues(categoryValues);
};

const getDepartmentAliases = async (departments) => {
  const aliases = new Map();
  const uniqueDepartments = uniqueValues(departments);

  if (uniqueDepartments.length === 0) return aliases;

  const departmentDocs = await Department.find({
    $or: [
      { shortName: { $in: uniqueDepartments } },
      { organization: { $in: uniqueDepartments } },
      { detailsName: { $in: uniqueDepartments } },
      { departmentBanglaShortName: { $in: uniqueDepartments } },
      { LTMLicenseNameCode: { $in: uniqueDepartments } },
    ],
  }).lean();

  for (const dept of uniqueDepartments) {
    aliases.set(dept, [dept]);
  }

  for (const doc of departmentDocs) {
    const docValues = uniqueValues([
      doc.shortName,
      doc.organization,
      doc.detailsName,
      doc.departmentBanglaShortName,
      doc.LTMLicenseNameCode,
    ].flatMap(splitValues));

    for (const selected of uniqueDepartments) {
      if (valuesMatch([selected], docValues)) {
        aliases.set(selected, uniqueValues([...(aliases.get(selected) || []), ...docValues]));
      }
    }
  }

  return aliases;
};

const getCategoryAliases = async (categories) => {
  const aliases = new Map();
  const uniqueCategories = uniqueValues(categories);

  if (uniqueCategories.length === 0) return aliases;

  const categoryDocs = await TenderCategory.find({
    $or: [
      { cat_name: { $in: uniqueCategories } },
      { sub_cat_name: { $in: uniqueCategories } },
    ],
  }).lean();

  for (const cat of uniqueCategories) {
    aliases.set(cat, [cat]);
  }

  for (const doc of categoryDocs) {
    const docValues = uniqueValues([
      doc.cat_name,
      doc.sub_cat_name,
      doc.cat_id,
      doc.sub_cat_id,
    ].flatMap(splitValues));

    for (const selected of uniqueCategories) {
      if (valuesMatch([selected], docValues)) {
        aliases.set(selected, uniqueValues([...(aliases.get(selected) || []), ...docValues]));
      }
    }
  }

  return aliases;
};

exports.notifyMatchingUsers = async (tender) => {
  try {
    const tenderDistricts = splitValues(tender.locationDistrict);
    const tenderDepartmentValues = getTenderDepartmentValues(tender);
    const tenderCategoryValues = getTenderCategoryValues(tender);

    if (
      tenderDistricts.length === 0 &&
      tenderDepartmentValues.length === 0 &&
      tenderCategoryValues.length === 0
    ) {
      console.log("[Notify] No match conditions - skipping");
      return;
    }

    const candidateUsers = await User.find({
      $or: [
        ...(tenderDistricts.length > 0 ? [{ district: { $in: tenderDistricts } }] : []),
        ...(tenderDepartmentValues.length > 0
          ? [{ departments: { $exists: true, $ne: [] } }]
          : []),
        ...(tenderCategoryValues.length > 0
          ? [{ categories: { $exists: true, $ne: [] } }]
          : []),
      ],
    }).select("_id userId district categories departments");

    // Build a map: MongoDB _id -> JWT userId (the key socket middleware uses)
    const userIdMap = new Map();
    for (const user of candidateUsers) {
      userIdMap.set(String(user._id), user.userId);
    }

    const selectedDepartments = uniqueValues(
      candidateUsers.flatMap((user) => user.departments || [])
    );
    const selectedCategories = uniqueValues(
      candidateUsers.flatMap((user) => user.categories || [])
    );
    const [departmentAliases, categoryAliases] = await Promise.all([
      getDepartmentAliases(selectedDepartments),
      getCategoryAliases(selectedCategories),
    ]);

    const notificationDocs = [];

    for (const user of candidateUsers) {
      // Check district match
      if (valuesMatch(user.district || [], tenderDistricts)) {
        notificationDocs.push({
          user: user._id,
          tender: tender._id,
          matchType: "district",
          matchValue: tenderDistricts[0],
        });
      }

      // Check department match
      if (user.departments?.length > 0 && tenderDepartmentValues.length > 0) {
        for (const department of user.departments) {
          const aliases = departmentAliases.get(department) || [department];
          if (valuesMatch(aliases, tenderDepartmentValues)) {
            notificationDocs.push({
              user: user._id,
              tender: tender._id,
              matchType: "department",
              matchValue: department,
            });
            break;
          }
        }
      }

      // Check category match
      if (user.categories?.length > 0 && tenderCategoryValues.length > 0) {
        for (const category of user.categories) {
          const aliases = categoryAliases.get(category) || [category];
          if (valuesMatch(aliases, tenderCategoryValues)) {
            notificationDocs.push({
              user: user._id,
              tender: tender._id,
              matchType: "category",
              matchValue: category,
            });
            break;
          }
        }
      }
    }

    if (notificationDocs.length === 0) {
      console.log("[Notify] No notification docs created (no user matched criteria)");
      return;
    }

    const dedupedDocs = [];
    const seenDocs = new Set();

    for (const doc of notificationDocs) {
      const key = `${doc.user}:${doc.tender}:${doc.matchType}:${normalize(doc.matchValue)}`;
      if (!seenDocs.has(key)) {
        seenDocs.add(key);
        dedupedDocs.push(doc);
      }
    }

    const existingNotifications = await Notification.find({
      tender: tender._id,
      user: { $in: dedupedDocs.map((doc) => doc.user) },
    }).select("user tender matchType matchValue");

    const existingKeys = new Set(
      existingNotifications.map(
        (doc) => `${doc.user}:${doc.tender}:${doc.matchType}:${normalize(doc.matchValue)}`
      )
    );

    const newNotificationDocs = dedupedDocs.filter(
      (doc) =>
        !existingKeys.has(
          `${doc.user}:${doc.tender}:${doc.matchType}:${normalize(doc.matchValue)}`
        )
    );

    if (newNotificationDocs.length === 0) {
      console.log("[Notify] Matching notifications already exist - skipping");
      return;
    }

    console.log("[Notify] Creating", newNotificationDocs.length, "notifications");

    // Batch insert notifications
    await Notification.insertMany(newNotificationDocs);

    // Emit real-time socket events (deduplicated per user)
    const userNotifications = new Map();
    for (const doc of newNotificationDocs) {
      const uid = String(doc.user);
      if (!userNotifications.has(uid)) {
        userNotifications.set(uid, []);
      }
      userNotifications.get(uid).push(doc);
    }

    for (const [mongoId, docs] of userNotifications) {
      const socketKey = userIdMap.get(mongoId);
      emitToUser(socketKey, "new-notification", {
        count: docs.length,
        matches: docs.map((d) => ({
          matchType: d.matchType,
          matchValue: d.matchValue,
          tenderId: tender.tenderId,
          descriptionOfWorks: tender.descriptionOfWorks,
          organization: tender.organization,
        })),
      });
    }

    const externalIds = [...userNotifications.keys()]
      .map((mongoId) => userIdMap.get(mongoId))
      .filter(Boolean);

    try {
      await sendPushToExternalIds({
        externalIds,
        title: "New tender matched your preferences",
        message: `${tender.tenderId || "A tender"} matched your saved filters.`,
        data: {
          type: "tender_match",
          tenderMongoId: String(tender._id),
          tenderId: tender.tenderId,
        },
      });
    } catch (pushError) {
      console.error("Error sending OneSignal push:", pushError.message);
    }
  } catch (error) {
    console.error("Error in notifyMatchingUsers:", error.message);
  }
};
