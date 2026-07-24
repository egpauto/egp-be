const { default: mongoose, Types } = require("mongoose");
const CompanyMigration = require("../models/CompanyMigration");
const JobOrder = require("../models/JobOrder");
const JobOrderCart = require("../models/JobOrderCart");
const User = require("../models/User");
const EgpListedCompany = require("../models/EgpListedCompany");
const Tender = require("../models/Tender");

exports.getUserAllEgpMailFromDB = async (user) => {
  const activeEmails = await EgpListedCompany.find({ status: "active" }).select(
    "egpEmail -_id"
  );
  const activeEmailList = activeEmails.map((item) => item.egpEmail);
  const result = await CompanyMigration.aggregate([
    { $match: { user, egpEmail: { $in: activeEmailList } } },
    { $group: { _id: "$egpEmail" } },
    { $project: { _id: 0, email: "$_id" } },
  ]);
  return result;
};

exports.getSingleJobOrderFromDB = async (id) => {
  const result = await JobOrder.findOne(
    { "jobOrders._id": id },
    { "jobOrders.$": 1 }
  );

  if (!result || !result.jobOrders || result.jobOrders.length === 0) {
    return null;
  }

  return result.jobOrders[0];
};

exports.createJobOrderIntoDB = async (data) => {

  try {
    const getLastOrder = await JobOrder.find().sort({ _id: -1 }).limit(1);
    const id = getLastOrder[0]?.orderId;

    let orderId;
    if (id) {
      orderId = parseInt(id) + 1;
    } else {
      orderId = 1001;
    }

    const updatedJobOrders = data.jobOrders?.map((item) => ({
      ...item,
      orderId,
      jobId: Number(`${orderId}${item?.jobId}`),
    }));
    const result = await JobOrder.create({
      ...data,
      orderId,
      jobOrders: updatedJobOrders,
    });

    const idsToDelete = data.jobOrders?.map((item) => item._id).filter(Boolean);
    if (idsToDelete && idsToDelete.length > 0) {
      const objectIds = idsToDelete.map((id) => new Types.ObjectId(id));
      await JobOrderCart.deleteMany({ _id: { $in: objectIds } });
    }
    if (data.user && data.remainingBalance !== undefined) {
      const updatedUser = await User.findOneAndUpdate(
        { email: data.user },
        { "wallet.balance": data.remainingBalance },
        { new: true }
      );
    }
    // console.log("Job order created successfully:", result);
    return result;
  } catch (error) {
    console.log(error);
  }
};

exports.getAllJobOrdersFromDB = async (searchTerm) => {
  const query =
    searchTerm && searchTerm !== "undefined"
      ? {
        $or: [
          { "jobOrders.egpMail": { $regex: searchTerm, $options: "i" } },
          { "jobOrders.tenderId": { $regex: searchTerm, $options: "i" } },
          { "jobOrders.bankName": { $regex: searchTerm, $options: "i" } },
          { "jobOrders.userMail": { $regex: searchTerm, $options: "i" } },
        ],
      }
      : {};

  const result = await JobOrder.aggregate([
    { $unwind: "$jobOrders" },
    { $match: query },
    { $replaceRoot: { newRoot: "$jobOrders" } },
  ]);

  return result;
};

exports.getUsersAllJobOrdersFromDB = async (searchTerm, user, page = 1, limit = 20, status) => {
  if (user === undefined) {
    return {
      data: [],
      pagination: {
        currentPage: 1,
        totalPages: 0,
        totalCount: 0,
        limit: parseInt(limit) || 20,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    };
  }

  // Parse and validate pagination parameters
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.max(1, parseInt(limit) || 20);
  const skip = (pageNum - 1) * limitNum;

  // Build search query
  const query =
    searchTerm && searchTerm !== "undefined"
      ? {
        $or: [
          { "jobOrders.egpMail": { $regex: searchTerm, $options: "i" } },
          { "jobOrders.tenderId": { $regex: searchTerm, $options: "i" } },
          { "jobOrders.bankName": { $regex: searchTerm, $options: "i" } },
          { "jobOrders.userMail": { $regex: searchTerm, $options: "i" } },
        ],
      }
      : {};

  const userQuery = user ? { user } : {};

  // Build status filter - if status is "all" or empty/undefined, don't filter
  const statusQuery =
    status && status !== "all" && status !== "undefined" && String(status).trim() !== ""
      ? { "jobOrders.status": String(status).trim() }
      : {};

  // Get total count with filters applied
  const countResult = await JobOrder.aggregate([
    { $unwind: "$jobOrders" },
    { $match: query },
    { $match: userQuery },
    { $match: statusQuery },
    { $count: "total" },
  ]);

  const totalCount = countResult[0]?.total || 0;
  const totalPages = Math.ceil(totalCount / limitNum);

  // Get paginated results
  const result = await JobOrder.aggregate([
    { $unwind: "$jobOrders" },
    { $match: query },
    { $match: userQuery },
    { $match: statusQuery },
    { $replaceRoot: { newRoot: "$jobOrders" } },
    { $skip: skip },
    { $limit: limitNum },
  ]);

  return {
    data: result,
    pagination: {
      currentPage: pageNum,
      totalPages: totalPages,
      totalCount: totalCount,
      limit: limitNum,
      hasNextPage: pageNum < totalPages,
      hasPreviousPage: pageNum > 1,
    },
  };
};

exports.getUsersAllJobOrdersCountFromDB = async (user) => {
  if (!user) {
    return {
      waiting: 0,
      working: 0,
      canceled: 0,
      fulfilled: 0,
      total: 0,
      newOrders: 0,
    };
  }

  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

  const result = await JobOrder.aggregate([
    { $match: { user } }, // filter by user first
    { $unwind: "$jobOrders" }, // flatten the jobOrders array
    {
      $facet: {
        statusCounts: [
          {
            $group: {
              _id: "$jobOrders.status",
              count: { $sum: 1 },
            },
          },
        ],
        totalCount: [{ $count: "total" }],
        newOrders: [
          {
            $match: {
              "jobOrders.createdAt": { $gte: oneMonthAgo },
            },
          },
          { $count: "newOrders" },
        ],
      },
    },
  ]);

  const counts = {
    waiting: 0,
    working: 0,
    canceled: 0,
    fulfilled: 0,
    total: 0,
    newOrders: 0,
  };

  if (result.length > 0) {
    const [data] = result;

    data.statusCounts.forEach(({ _id, count }) => {
      if (counts.hasOwnProperty(_id)) {
        counts[_id] = count;
      }
    });

    counts.total = data.totalCount[0]?.total || 0;
    counts.newOrders = data.newOrders[0]?.newOrders || 0;
  }

  return counts;
};

exports.getUsersRecentJobOrdersFromDB = async (user) => {
  if (!user) {
    return [];
  }

  const jobOrderDoc = await JobOrder.findOne({ user })
    .sort({ createdAt: -1 })
    .select("jobOrders");

  if (!jobOrderDoc) {
    return [];
  }

  const jobOrdersWithDetails = [];

  for (const jobOrder of jobOrderDoc.jobOrders) {
    const tenderId = Number(jobOrder?.tenderId)
    const tender = await Tender.findOne({ tenderId }).select("openingDateTime");

    const egpCompany = await EgpListedCompany.findOne({
      egpEmail: jobOrder?.egpMail,
    }).select("companyName");

    jobOrdersWithDetails.push({
      ...jobOrder.toObject(),
      openingDateTime: tender?.openingDateTime || null,
      companyName: egpCompany?.companyName || null,
    });
  }

  return jobOrdersWithDetails;
};

exports.updateJobOrderStatusInDB = async (data) => {
  const { orderId, jobId, status } = data;
  try {
    const result = await JobOrder.updateOne(
      { orderId },
      {
        $set: {
          "jobOrders.$[elem].status": status,
        },
      },
      {
        arrayFilters: [{ "elem.jobId": jobId }],
      }
    );


  } catch (error) {
    console.error("Update Error:", error);
  }
};

exports.getByPassReportFromDB = async (page = "1", limit = "20", user) => {
  try {
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 20;
    const skip = (pageNum - 1) * limitNum;

    // Build filter conditions based on user parameter
    // If user is null (admin/moderator), show all bypass reports
    // Otherwise, filter by specific user email
    const userFilterCondition = user
      ? { $eq: ["$$job.userMail", user] }
      : { $ne: ["$$job.userMail", null] }; // Just ensure userMail exists

    const totalCountResult = await JobOrder.aggregate([
      {
        $addFields: {
          jobOrders: {
            $filter: {
              input: "$jobOrders",
              as: "job",
              cond: {
                $and: [
                  { $ne: ["$$job.status", "fulfilled"] },
                  { $ne: ["$$job.status", "canceled"] },
                  userFilterCondition,
                ],
              },
            },
          },
        },
      },
      { $unwind: "$jobOrders" },
      { $count: "total" },
    ]);
    const total = totalCountResult[0]?.total || 0;
    const allJobOrders = await JobOrder.aggregate([
      {
        $addFields: {
          jobOrders: {
            $filter: {
              input: "$jobOrders",
              as: "job",
              cond: {
                $and: [
                  { $ne: ["$$job.status", "fulfilled"] },
                  { $ne: ["$$job.status", "canceled"] },
                  userFilterCondition
                ],
              },
            },
          },
        },
      },

      // Now unwind only the filtered jobOrders
      { $unwind: "$jobOrders" },

      // Add parent orderId to each jobOrder
      {
        $addFields: {
          "jobOrders.orderId": "$orderId",
          // Trim whitespace from tenderId before converting to int
          // Use $convert with onError to handle conversion failures gracefully
          "jobOrders.tenderIdNum": {
            $convert: {
              input: {
                $trim: {
                  input: { $toString: "$jobOrders.tenderId" }
                }
              },
              to: "int",
              onError: 0, // Default to 0 if conversion fails
              onNull: 0   // Default to 0 if value is null
            }
          },
        },
      },

      // Lookup to EgpListedCompany using egpMail from jobOrders
      {
        $lookup: {
          from: "egplistedcompanies", // This is the actual collection name (lowercase & plural by default)
          localField: "jobOrders.egpMail",
          foreignField: "egpEmail",
          as: "companyInfo",
        },
      },

      // Flatten the companyInfo array
      {
        $unwind: {
          path: "$companyInfo",
          preserveNullAndEmptyArrays: true, // In case no match is found
        },
      },

      // Merge the desired fields into jobOrders
      {
        $addFields: {
          "jobOrders.companyName": "$companyInfo.companyName",
          // Rename autho -> author for frontend compatibility
          "jobOrders.author": "$companyInfo.autho",
          "jobOrders.nid": "$companyInfo.nid",
          "jobOrders.tin": "$companyInfo.tin",
          "jobOrders.vat": "$companyInfo.vat",
          "jobOrders.tinReturnCertificate": "$companyInfo.tinReturnCertificate",
          "jobOrders.vatReturnCertificate": "$companyInfo.vatReturnCertificate",
          // Rename updateAuditReportFileName -> auditReport for frontend compatibility
          "jobOrders.auditReport": "$companyInfo.updateAuditReportFileName",
          "jobOrders.manpower": "$companyInfo.manpower",
          "jobOrders.equipment": "$companyInfo.equipment",
          "jobOrders.folderFile": "$companyInfo.folderFile",
          "jobOrders.trade": "$companyInfo.trade",
          "jobOrders.password": "$companyInfo.password",
          // jobNo: expose the internal jobId as jobNo for the frontend
          "jobOrders.jobNo": "$jobOrders.jobId",
          // slNoLineOfCredit: map from SLOfCredit field in job order
          "jobOrders.slNoLineOfCredit": "$jobOrders.SLOfCredit",
          // other2: map from other2Map field in job order
          "jobOrders.other2": "$jobOrders.other2Map",
          // bankName: always sourced from EgpListedCompany for consistency
          "jobOrders.bankName": "$companyInfo.bankName",

          "jobOrders.other1": {
            $cond: {
              if: { $eq: ["$jobOrders.other1Map", "yes"] },
              then: "$companyInfo.other1",
              else: "$$REMOVE", // Cleanly removes the field if not "yes"
            },
          },

          // Add departmentLicenses Map from companyInfo
          "jobOrders.departmentLicenses": "$companyInfo.departmentLicenses",

          // Add companyAddress from companyInfo
          "jobOrders.companyAddress": "$companyInfo.companyAddress",
        },
      },
      // Lookup to User collection using userMail from jobOrders
      {
        $lookup: {
          from: "users", // Name of the User collection
          localField: "jobOrders.userMail", // Field in jobOrders to match
          foreignField: "email", // Field in User collection to match
          as: "userInfo",
        },
      },

      // Flatten the userInfo array
      {
        $unwind: {
          path: "$userInfo",
          preserveNullAndEmptyArrays: true, // In case no match is found
        },
      },

      // Add the whatsApp field from userInfo to jobOrders
      {
        $addFields: {
          "jobOrders.whatsApp": "$userInfo.whatsApp",
        },
      },

      {
        $lookup: {
          from: "tenders",
          localField: "jobOrders.tenderIdNum",
          foreignField: "tenderId",
          as: "tenderInfo",
        },
      },
      {
        $unwind: {
          path: "$tenderInfo",
          preserveNullAndEmptyArrays: true,
        },
      },

      // Add tender fields and license lookup
      {
        $addFields: {
          "jobOrders.ActivitytotalDays": "$tenderInfo.ActivitytotalDays",
          "jobOrders.TentativeCompletionDate": "$tenderInfo.TentativeCompletionDate",
          "jobOrders.TentativeStartDate": "$tenderInfo.TentativeStartDate",
          // liquidAsset: prefer value entered at job-order time,
          // fall back to tender's liquidAssets, then 0
          "jobOrders.liquidAsset": {
            $cond: {
              if: {
                $and: [
                  { $ne: ["$jobOrders.liquidAssetsTenderAmount", null] },
                  { $ne: ["$jobOrders.liquidAssetsTenderAmount", ""] },
                  { $gt: ["$jobOrders.liquidAssetsTenderAmount", 0] },
                ],
              },
              then: "$jobOrders.liquidAssetsTenderAmount",
              else: {
                $ifNull: ["$tenderInfo.liquidAssets", 0],
              },
            },
          },
          "jobOrders.LtmLicenseNameCode": {
            $cond: {
              if: {
                $and: [
                  { $ne: ["$tenderInfo.LtmLicenseNameCode", null] },
                  { $ne: ["$tenderInfo.LtmLicenseNameCode", ""] },
                ],
              },
              then: "$tenderInfo.LtmLicenseNameCode",
              else: "LGED", // Default to LGED if no code in tender
            },
          },

          // Smart license SL lookup based on LtmLicenseNameCode
          // Renamed licenseSL -> ltmLicense for frontend compatibility
          "jobOrders.ltmLicense": {
            $let: {
              vars: {
                // Determine the code to look for (default to LGED if tender missing it)
                targetCode: {
                  $cond: {
                    if: {
                      $and: [
                        { $ne: ["$tenderInfo.LtmLicenseNameCode", null] },
                        { $ne: ["$tenderInfo.LtmLicenseNameCode", ""] }
                      ]
                    },
                    then: "$tenderInfo.LtmLicenseNameCode",
                    else: "LGED"
                  }
                },
                // Convert user licenses map to array for filtering
                userLicenses: { $objectToArray: { $ifNull: ["$jobOrders.departmentLicenses", {}] } }
              },
              in: {
                $let: {
                  vars: {
                    // Try to find the license matching targetCode
                    primaryMatch: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$$userLicenses",
                            as: "item",
                            cond: { $eq: ["$$item.k", "$$targetCode"] }
                          }
                        },
                        0
                      ]
                    },
                    // Try to find the LGED license (fallback)
                    fallbackMatch: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: "$$userLicenses",
                            as: "item",
                            cond: { $eq: ["$$item.k", "LGED"] }
                          }
                        },
                        0
                      ]
                    }
                  },
                  in: {
                    $switch: {
                      branches: [
                        // If primary match exists, use its value
                        { case: { $ne: ["$$primaryMatch", null] }, then: "$$primaryMatch.v" },
                        // If fallback (LGED) exists, use its value
                        { case: { $ne: ["$$fallbackMatch", null] }, then: "$$fallbackMatch.v" }
                      ],
                      default: 0
                    }
                  }
                }
              }
            }
          },
        },
      },

      // Replace root with the updated jobOrders object
      {
        $replaceRoot: { newRoot: "$jobOrders" },
      },

      // Calculate activityDate1 (always 3) and activityDate2 (day difference - 3)
      {
        $addFields: {
          activityDate1: 3,
          activityDate2: {
            $let: {
              vars: {
                // Try parsing "DD-MMM-YYYY" first (EGP scrape format e.g. "15-Jan-2025")
                // then fallback to "YYYY-MM-DD"
                completionDate: {
                  $switch: {
                    branches: [
                      {
                        case: { $ne: [{ $ifNull: ["$TentativeCompletionDate", null] }, null] },
                        then: {
                          $ifNull: [
                            {
                              $dateFromString: {
                                dateString: { $ifNull: ["$TentativeCompletionDate", ""] },
                                format: "%d-%b-%Y",
                                onError: null,
                                onNull: null,
                              },
                            },
                            {
                              $dateFromString: {
                                dateString: { $ifNull: ["$TentativeCompletionDate", ""] },
                                format: "%Y-%m-%d",
                                onError: null,
                                onNull: null,
                              },
                            }
                          ]
                        }
                      }
                    ],
                    default: null
                  }
                },
                startDate: {
                  $switch: {
                    branches: [
                      {
                        case: { $ne: [{ $ifNull: ["$TentativeStartDate", null] }, null] },
                        then: {
                          $ifNull: [
                            {
                              $dateFromString: {
                                dateString: { $ifNull: ["$TentativeStartDate", ""] },
                                format: "%d-%b-%Y",
                                onError: null,
                                onNull: null,
                              },
                            },
                            {
                              $dateFromString: {
                                dateString: { $ifNull: ["$TentativeStartDate", ""] },
                                format: "%Y-%m-%d",
                                onError: null,
                                onNull: null,
                              },
                            }
                          ]
                        }
                      }
                    ],
                    default: null
                  }
                },
              },
              in: {
                $cond: {
                  if: {
                    $and: [
                      { $ne: ["$$completionDate", null] },
                      { $ne: ["$$startDate", null] },
                    ],
                  },
                  then: {
                    $subtract: [
                      {
                        $dateDiff: {
                          startDate: "$$startDate",
                          endDate: "$$completionDate",
                          unit: "day",
                        },
                      },
                      3,
                    ],
                  },
                  else: 30,
                },
              },
            },
          },
        },
      },
      { $skip: skip },
      { $limit: limitNum },
    ]);
    return { allJobOrders, total };
  } catch (err) {
    console.error("Error fetching enriched job orders:", err);
    // Always return consistent structure even on error
    return { allJobOrders: [], total: 0 };
  }
};

exports.getLtmLicenseSLFromDB = async (email, field) => {
  try {
    const doc = await EgpListedCompany.findOne({ egpEmail: email });
    if (!doc) return null;
    return { SL: doc[field] || null };
  } catch (error) {
    console.error("Error fetching LTM License SL:", error);
    return null;
  }
};
