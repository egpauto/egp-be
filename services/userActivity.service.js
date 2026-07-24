const mongoose = require("mongoose");
const UserActivity = require("../models/UserActivity");

const parseUserAgent = (uaString) => {
  if (!uaString) return { os: "Unknown OS", browser: "Unknown Browser" };
  
  let os = "Other";
  if (uaString.includes("Windows")) os = "Windows";
  else if (uaString.includes("Android")) os = "Android";
  else if (uaString.includes("iPhone") || uaString.includes("iPad")) os = "iOS";
  else if (uaString.includes("Macintosh") || uaString.includes("Mac OS X")) os = "macOS";
  else if (uaString.includes("Linux")) os = "Linux";
  
  let browser = "Other";
  if (uaString.includes("Firefox")) browser = "Firefox";
  else if (uaString.includes("SamsungBrowser")) browser = "Samsung Browser";
  else if (uaString.includes("Opera") || uaString.includes("OPR")) browser = "Opera";
  else if (uaString.includes("Edge") || uaString.includes("Edg")) browser = "Edge";
  else if (uaString.includes("Chrome")) browser = "Chrome";
  else if (uaString.includes("Safari")) browser = "Safari";
  else if (uaString.includes("MSIE") || uaString.includes("Trident")) browser = "IE";
  
  return { os, browser };
};

// Bulk-insert a batch of activity events. Identity (userId/email) is stamped
// server-side from req.user — the client never supplies its own identity.
exports.logActivityBatch = async (userId, email, events, userAgent) => {
  if (!Array.isArray(events) || events.length === 0) {
    return { inserted: 0 };
  }

  const device = parseUserAgent(userAgent);

  const docs = events.map((event) => ({
    userId: Number(userId),
    email: email || undefined,
    type: event.type,
    path: event.path,
    pageName: event.pageName,
    service: event.service,
    meta: {
      ...(event.meta || {}),
      device
    },
  }));

  await UserActivity.insertMany(docs);
  return { inserted: docs.length };
};

// Aggregate a single user's activity into top pages, top services, a recent
// timeline, and summary counters. Uses $facet (see jobOrder.service.js pattern).
exports.getUserActivityStats = async (userId) => {
  const match = { userId: Number(userId) };

  const [result] = await UserActivity.aggregate([
    { $match: match },
    {
      $facet: {
        topPages: [
          { $match: { type: "page_view" } },
          {
            $group: {
              _id: "$path",
              pageName: { $first: "$pageName" },
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ],
        topServices: [
          { $match: { type: "service_use" } },
          {
            $group: {
              _id: "$service",
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ],
        recent: [
          { $sort: { createdAt: -1 } },
          { $limit: 20 },
          {
            $project: {
              type: 1,
              path: 1,
              pageName: 1,
              service: 1,
              createdAt: 1,
            },
          },
        ],
        summary: [
          {
            $group: {
              _id: null,
              totalEvents: { $sum: 1 },
              lastActive: { $max: "$createdAt" },
              pageViews: {
                $sum: { $cond: [{ $eq: ["$type", "page_view"] }, 1, 0] },
              },
              serviceUses: {
                $sum: { $cond: [{ $eq: ["$type", "service_use"] }, 1, 0] },
              },
            },
          },
        ],
      },
    },
  ]);

  const facet = result || {};
  const recent = facet.recent || [];
  const topPages = facet.topPages || [];
  
  // Storage for unique IDs to look up
  const userIdsToFetch = new Set();
  const tenderMongoIds = new Set();
  const migrationMongoIds = new Set();
  const egpCompanyMongoIds = new Set();

  const extractPathInfo = (path) => {
    if (!path) return null;
    const cleanPath = path.trim().replace(/^\/|\/$/g, "");
    const segments = cleanPath.split("/");
    const last = segments[segments.length - 1];

    if (!last) return null;

    // Check if it's a numeric userId
    if ((cleanPath.startsWith("dashboard/users/") || cleanPath.startsWith("users/")) && /^\d+$/.test(last)) {
      return { type: "user", id: Number(last) };
    }

    // Check if it's a 24-character hexadecimal Mongo ID
    if (/^[0-9a-fA-F]{24}$/.test(last)) {
      if (cleanPath.includes("view-tender") || cleanPath.includes("tenderdashboard") || cleanPath.includes("nppi-calculation") || cleanPath.includes("my-stl-calculations")) {
        return { type: "tender", id: last };
      }
      if (cleanPath.includes("company-migration") || cleanPath.includes("company-registration") || cleanPath.includes("company-details")) {
        return { type: "migration", id: last };
      }
      if (cleanPath.includes("egp-listed-company")) {
        return { type: "egp-company", id: last };
      }
    }
    return null;
  };

  // Collect IDs from recent logs
  recent.forEach(item => {
    const info = extractPathInfo(item.path);
    if (info) {
      if (info.type === "user") userIdsToFetch.add(info.id);
      if (info.type === "tender") tenderMongoIds.add(info.id);
      if (info.type === "migration") migrationMongoIds.add(info.id);
      if (info.type === "egp-company") egpCompanyMongoIds.add(info.id);
    }
  });

  // Collect IDs from topPages
  topPages.forEach(item => {
    const info = extractPathInfo(item._id);
    if (info) {
      if (info.type === "user") userIdsToFetch.add(info.id);
      if (info.type === "tender") tenderMongoIds.add(info.id);
      if (info.type === "migration") migrationMongoIds.add(info.id);
      if (info.type === "egp-company") egpCompanyMongoIds.add(info.id);
    }
  });

  // Database models
  const User = require("../models/User");
  const Tender = require("../models/Tender");
  const LiveTender = require("../models/LiveTender");
  const CompanyMigration = require("../models/CompanyMigration");
  const EgpListedCompany = require("../models/EgpListedCompany");

  const nameMap = new Map();

  // Resolve user profile names (using async await queries)
  try {
    if (userIdsToFetch.size > 0) {
      const users = await User.find({ userId: { $in: Array.from(userIdsToFetch) } }).select("userId name");
      users.forEach(u => nameMap.set(`user:${u.userId}`, u.name));
    }
  } catch (err) {
    console.error("Resolve users failed:", err);
  }

  // Resolve tender reference IDs & package codes
  try {
    if (tenderMongoIds.size > 0) {
      const tids = Array.from(tenderMongoIds).map(id => {
        try { return new mongoose.Types.ObjectId(id); } catch { return null; }
      }).filter(Boolean);

      const tenders = await Tender.find({ _id: { $in: tids } }).select("_id tenderId packageNo");
      tenders.forEach(t => {
        const label = t.packageNo ? `Tender ID: ${t.tenderId} - Pkg: ${t.packageNo}` : `Tender ID: ${t.tenderId}`;
        nameMap.set(`tender:${t._id}`, label);
      });
      
      // Check in LiveTender for any missing ones
      const remainingIds = tids.filter(id => !nameMap.has(`tender:${id}`));
      if (remainingIds.length > 0) {
        const liveTenders = await LiveTender.find({ _id: { $in: remainingIds } }).select("_id tenderId BriefDescriptionofWorks");
        liveTenders.forEach(lt => {
          const desc = lt.BriefDescriptionofWorks ? lt.BriefDescriptionofWorks.substring(0, 20) + "..." : "";
          const label = desc ? `Live Tender ID: ${lt.tenderId} (${desc})` : `Live Tender ID: ${lt.tenderId}`;
          nameMap.set(`tender:${lt._id}`, label);
        });
      }
    }
  } catch (err) {
    console.error("Resolve tenders failed:", err);
  }

  // Resolve migrations company names
  try {
    if (migrationMongoIds.size > 0) {
      const mids = Array.from(migrationMongoIds).map(id => {
        try { return new mongoose.Types.ObjectId(id); } catch { return null; }
      }).filter(Boolean);
      const migrations = await CompanyMigration.find({ _id: { $in: mids } }).select("_id companyName");
      migrations.forEach(m => nameMap.set(`migration:${m._id}`, m.companyName));
    }
  } catch (err) {
    console.error("Resolve migrations failed:", err);
  }

  // Resolve listed companies
  try {
    if (egpCompanyMongoIds.size > 0) {
      const cids = Array.from(egpCompanyMongoIds).map(id => {
        try { return new mongoose.Types.ObjectId(id); } catch { return null; }
      }).filter(Boolean);
      const companies = await EgpListedCompany.find({ _id: { $in: cids } }).select("_id companyName");
      companies.forEach(c => nameMap.set(`egp-company:${c._id}`, c.companyName));
    }
  } catch (err) {
    console.error("Resolve egp listed companies failed:", err);
  }

  // Mapper function to inject resolved target names
  const resolveItem = (item, pathField) => {
    const pathVal = item[pathField];
    const info = extractPathInfo(pathVal);
    if (info) {
      const name = nameMap.get(`${info.type}:${info.id}`);
      if (name) {
        return { ...item, targetName: name };
      }
    }
    return item;
  };

  const resolvedRecent = recent.map(item => {
    return resolveItem(item, "path");
  });

  const resolvedTopPages = topPages.map(item => {
    const resolved = resolveItem(item, "_id");
    if (resolved.targetName) {
      let prefix = resolved.pageName || "";
      if (prefix.includes("(")) {
        prefix = prefix.split("(")[0]?.trim() || "";
      }
      return { ...resolved, pageName: `${prefix} (${resolved.targetName})` };
    }
    return item;
  });

  return {
    topPages: resolvedTopPages,
    topServices: facet.topServices || [],
    recent: resolvedRecent,
    summary:
      facet.summary?.[0] || { totalEvents: 0, lastActive: null, pageViews: 0, serviceUses: 0 },
  };
};
