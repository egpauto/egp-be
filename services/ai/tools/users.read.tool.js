/**
 * User-domain admin read tools.
 *
 * Granular: get_user_statistics, search_users, get_user_activity_status
 * Composite: get_user_overview — total + role/district breakdown + active/inactive
 *            in a single call, so the model answers the holistic "user overview"
 *            question without chaining several tools (and totals cannot drift).
 *
 * The active/inactive definition is shared with get_user_activity_status via
 * activityCoreStages(), so both tools agree on what "active" means.
 */

const {
  Joi,
  USER_ROLES,
  stringFilter,
  pagingProperties,
  functionTool,
  baseSchema,
  pageSchema,
  insensitive,
  dateRange,
  pagination,
  cleanGroupRows,
  formatReport,
} = require("./_shared");

const tools = [
  functionTool(
    "get_user_statistics",
    "Get exact platform user counts, optionally filtered by role, district, profile completion, or registration date. Use this for totals and breakdowns, not search_users.",
    {
      role: { type: "string", enum: USER_ROLES },
      district: stringFilter,
      isProfileComplete: { type: "boolean" },
      from: { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" },
      to: { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" },
      groupBy: { type: "string", enum: ["role", "district", "day", "month", "none"], default: "none" },
    }
  ),
  functionTool(
    "search_users",
    "Search users and return only admin-safe fields. Use for user lists or a specific user lookup. Results are paginated and capped at 20.",
    {
      query: { type: "string", minLength: 1, maxLength: 120, description: "Name, email, phone, WhatsApp, or numeric user ID" },
      role: { type: "string", enum: USER_ROLES },
      district: stringFilter,
      isProfileComplete: { type: "boolean" },
      from: { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" },
      to: { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" },
      sortBy: { type: "string", enum: ["createdAt", "name", "userId"], default: "createdAt" },
      sortOrder: { type: "string", enum: ["asc", "desc"], default: "desc" },
      ...pagingProperties,
    }
  ),
  functionTool(
    "get_user_activity_status",
    "Get exact active/inactive user counts and a bounded user list. Active means the user has tracked page or service activity within activeWithinDays; inactive includes users with older or no tracked activity.",
    {
      status: { type: "string", enum: ["active", "inactive", "all"], default: "all" },
      activeWithinDays: { type: "integer", minimum: 1, maximum: 365, default: 30 },
      ...pagingProperties,
    }
  ),
  functionTool(
    "get_user_overview",
    "Holistic user overview in ONE call: total users, role + district breakdowns, and active/inactive/never-active counts (active = tracked activity within activeWithinDays), plus a bounded user list filtered by status. Prefer this over calling get_user_statistics and get_user_activity_status separately when the admin wants an overall picture of users.",
    {
      activeWithinDays: { type: "integer", minimum: 1, maximum: 365, default: 30 },
      status: { type: "string", enum: ["active", "inactive", "all"], default: "all" },
      ...pagingProperties,
    }
  ),
];

const schemas = {
  get_user_statistics: Joi.object({
    role: Joi.string().valid(...USER_ROLES),
    district: Joi.string().trim().min(1).max(100),
    isProfileComplete: Joi.boolean(),
    ...baseSchema,
    groupBy: Joi.string().valid("role", "district", "day", "month", "none").default("none"),
  }),
  search_users: Joi.object({
    query: Joi.string().trim().min(1).max(120),
    role: Joi.string().valid(...USER_ROLES),
    district: Joi.string().trim().min(1).max(100),
    isProfileComplete: Joi.boolean(),
    ...baseSchema,
    sortBy: Joi.string().valid("createdAt", "name", "userId").default("createdAt"),
    sortOrder: Joi.string().valid("asc", "desc").default("desc"),
    ...pageSchema,
  }),
  get_user_activity_status: Joi.object({
    status: Joi.string().valid("active", "inactive", "all").default("all"),
    activeWithinDays: Joi.number().integer().min(1).max(365).default(30),
    ...pageSchema,
  }),
  get_user_overview: Joi.object({
    activeWithinDays: Joi.number().integer().min(1).max(365).default(30),
    status: Joi.string().valid("active", "inactive", "all").default("all"),
    ...pageSchema,
  }),
};

// Shared $lookup + activity-classification stages. Both get_user_activity_status
// and get_user_overview build on this, so "active" means the same thing in both.
const activityCoreStages = (activeWithinDays) => {
  const UserActivity = require("../../../models/UserActivity");
  const cutoff = new Date(Date.now() - activeWithinDays * 24 * 60 * 60 * 1000);
  const stages = [
    {
      $lookup: {
        from: UserActivity.collection.name,
        let: { currentUserId: "$userId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$userId", "$$currentUserId"] } } },
          { $group: { _id: null, lastActive: { $max: "$createdAt" } } },
        ],
        as: "activitySummary",
      },
    },
    {
      $set: {
        lastActive: {
          $ifNull: [{ $arrayElemAt: ["$activitySummary.lastActive", 0] }, null],
        },
      },
    },
    {
      $set: {
        activityStatus: {
          $cond: [
            { $and: [{ $ne: ["$lastActive", null] }, { $gte: ["$lastActive", cutoff] }] },
            "active",
            "inactive",
          ],
        },
      },
    },
  ];
  return { cutoff, stages };
};

const execute = async (name, args) => {
  if (name === "get_user_statistics" || name === "search_users") {
    const User = require("../../../models/User");
    const filter = {};
    if (args.role) filter.role = args.role;
    if (args.district) filter.district = insensitive(args.district);
    if (args.isProfileComplete !== undefined) filter.isProfileComplete = args.isProfileComplete;
    const createdAt = dateRange(args.from, args.to);
    if (createdAt) filter.createdAt = createdAt;

    if (name === "get_user_statistics") {
      const total = await User.countDocuments(filter);
      if (args.groupBy === "none") return { ok: true, data: { total, filters: args } };
      const rows = await User.aggregate([
        { $match: filter },
        ...(args.groupBy === "district" ? [{ $unwind: { path: "$district", preserveNullAndEmptyArrays: true } }] : []),
        { $group: { _id: args.groupBy === "district" ? { $ifNull: ["$district", "Unassigned"] } : "$role", count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
      ]);
      return { ok: true, data: { total, groupBy: args.groupBy, breakdown: cleanGroupRows(rows), filters: args } };
    }

    // search_users
    if (args.query) {
      const clauses = ["name", "email", "phone", "whatsApp"].map((field) => ({ [field]: insensitive(args.query) }));
      if (/^\d+$/.test(args.query)) clauses.push({ userId: Number(args.query) });
      filter.$or = clauses;
    }
    const { page, limit, skip } = pagination(args);
    const [total, records] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .select("userId name email phone whatsApp role district wallet isProfileComplete createdAt")
        .sort({ [args.sortBy]: args.sortOrder === "asc" ? 1 : -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);
    return { ok: true, data: { total, page, limit, hasMore: skip + records.length < total, records } };
  }

  if (name === "get_user_activity_status") {
    const User = require("../../../models/User");
    const { page, limit, skip } = pagination(args);
    const { cutoff, stages: core } = activityCoreStages(args.activeWithinDays);
    const statusStages = args.status === "all" ? [] : [{ $match: { activityStatus: args.status } }];

    const [result] = await User.aggregate([
      ...core,
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                active: { $sum: { $cond: [{ $eq: ["$activityStatus", "active"] }, 1, 0] } },
                inactive: { $sum: { $cond: [{ $eq: ["$activityStatus", "inactive"] }, 1, 0] } },
                neverActive: { $sum: { $cond: [{ $eq: ["$lastActive", null] }, 1, 0] } },
              },
            },
          ],
          matching: [...statusStages, { $count: "total" }],
          records: [
            ...statusStages,
            { $sort: { lastActive: -1, createdAt: -1 } },
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                _id: 0,
                userId: 1,
                name: 1,
                email: 1,
                role: 1,
                district: 1,
                lastActive: 1,
                activityStatus: 1,
              },
            },
          ],
        },
      },
    ]);

    const summary = result?.summary?.[0] || { total: 0, active: 0, inactive: 0, neverActive: 0 };
    const matchingTotal = result?.matching?.[0]?.total || 0;
    const records = result?.records || [];
    return {
      ok: true,
      data: {
        ...summary,
        activeWithinDays: args.activeWithinDays,
        cutoff,
        status: args.status,
        matchingTotal,
        page,
        limit,
        hasMore: skip + records.length < matchingTotal,
        records,
      },
    };
  }

  if (name === "get_user_overview") {
    const User = require("../../../models/User");
    const { page, limit, skip } = pagination(args);
    const { cutoff, stages: core } = activityCoreStages(args.activeWithinDays);
    const statusMatch = args.status === "all" ? [] : [{ $match: { activityStatus: args.status } }];

    const [facetResult, roleRows, districtRows] = await Promise.all([
      User.aggregate([
        ...core,
        {
          $facet: {
            summary: [
              {
                $group: {
                  _id: null,
                  total: { $sum: 1 },
                  active: { $sum: { $cond: [{ $eq: ["$activityStatus", "active"] }, 1, 0] } },
                  inactive: { $sum: { $cond: [{ $eq: ["$activityStatus", "inactive"] }, 1, 0] } },
                  neverActive: { $sum: { $cond: [{ $eq: ["$lastActive", null] }, 1, 0] } },
                },
              },
            ],
            matching: [...statusMatch, { $count: "total" }],
            records: [
              ...statusMatch,
              { $sort: { lastActive: -1, createdAt: -1 } },
              { $skip: skip },
              { $limit: limit },
              {
                $project: {
                  _id: 0,
                  userId: 1,
                  name: 1,
                  email: 1,
                  role: 1,
                  district: 1,
                  lastActive: 1,
                  activityStatus: 1,
                },
              },
            ],
          },
        },
      ]),
      User.aggregate([...core, { $group: { _id: "$role", count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }]),
      User.aggregate([
        ...core,
        { $unwind: { path: "$district", preserveNullAndEmptyArrays: true } },
        { $group: { _id: { $ifNull: ["$district", "Unassigned"] }, count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 50 },
      ]),
    ]);

    const summary = facetResult?.summary?.[0] || { total: 0, active: 0, inactive: 0, neverActive: 0 };
    const matchingTotal = facetResult?.matching?.[0]?.total || 0;
    const records = facetResult?.records || [];
    return {
      ok: true,
      data: {
        totalUsers: summary.total,
        roleBreakdown: cleanGroupRows(roleRows),
        districtBreakdown: cleanGroupRows(districtRows),
        activityDefinition: { activeWithinDays: args.activeWithinDays, cutoff },
        activeCount: summary.active,
        inactiveCount: summary.inactive,
        neverActiveCount: summary.neverActive,
        status: args.status,
        users: records,
        page,
        limit,
        hasMore: skip + records.length < matchingTotal,
      },
    };
  }

  return { ok: false, error: "unknown_tool" };
};

const formatOverview = (data, language = "bn") => {
  const bn = language === "bn";
  const lines = [
    bn ? "## ব্যবহারকারী ওভারভিউ" : "## User overview",
    `${bn ? "মোট ব্যবহারকারী" : "Total users"}: ${data.totalUsers || 0}`,
    `${bn ? "সক্রিয়তার সংজ্ঞা" : "Activity definition"}: ${bn ? `গত ${data.activityDefinition?.activeWithinDays} দিনে tracked activity` : `tracked activity within the last ${data.activityDefinition?.activeWithinDays} days`}`,
    `${bn ? "সক্রিয়" : "Active"}: ${data.activeCount || 0} | ${bn ? "নিষ্ক্রিয়" : "Inactive"}: ${data.inactiveCount || 0} | ${bn ? "কখনও activity নেই" : "Never active"}: ${data.neverActiveCount || 0}`,
  ];
  if (data.roleBreakdown?.length) {
    lines.push("", bn ? "### ভূমিকা অনুযায়ী" : "### By role");
    for (const row of data.roleBreakdown) lines.push(`- ${row.key}: ${row.count}`);
  }
  if (data.districtBreakdown?.length) {
    lines.push("", bn ? "### জেলা অনুযায়ী" : "### By district");
    for (const row of data.districtBreakdown) lines.push(`- ${row.key}: ${row.count}`);
  }
  if (data.users?.length) {
    lines.push("", bn ? "### ব্যবহারকারী তালিকা" : "### Users");
    data.users.forEach((u, i) => {
      const district = u.district?.length ? u.district.join(", ") : "—";
      lines.push(`${i + 1}. ${u.name} | ${u.email} | role: ${u.role} | district: ${district} | ${u.activityStatus}`);
    });
    lines.push("", `${bn ? "পৃষ্ঠা" : "Page"}: ${data.page} | ${bn ? "সীমা" : "Limit"}: ${data.limit}`);
    if (data.hasMore) lines.push(bn ? "আরও ফলাফল আছে।" : "More results are available.");
  }
  return lines.join("\n");
};

const format = (name, result, language = "bn") => {
  if (name === "get_user_overview") {
    if (!result?.ok) {
      const bn = language === "bn";
      const detail = result?.details?.join("; ") || result?.error || "unknown_error";
      return bn ? `ওভারভিউ তৈরি করা যায়নি: ${detail}` : `Could not build the overview: ${detail}`;
    }
    return formatOverview(result.data, language);
  }
  return formatReport(name, result, language);
};

module.exports = { tools, schemas, execute, format };
