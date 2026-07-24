const LiveTender = require("../models/LiveTender");
const TenderIdCollection = require("../models/TenderId");
const { getTenderIdQuery } = require("./tenderId.service");

exports.getLiveTenderQuery = (query = {}) => {
    const {
        search,
        searchTerm,
        method,
        type,
        organization,
        locationDistrict,
        publicationDateTime,
        description
    } = query;

    const finalSearch = search || searchTerm;

    const filter = {
        // IMPORTANT: Only show tenders with future opening dates
        openingDateTime: { $gt: new Date().toISOString() }
    };

    if (finalSearch) {
        filter.$or = [
            {
                $expr: {
                    $regexMatch: {
                        input: { $toString: "$tenderId" },
                        regex: finalSearch,
                        options: "i"
                    }
                }
            },
            { BriefDescriptionofWorks: { $regex: finalSearch, $options: "i" } },
            { organization: { $regex: finalSearch, $options: "i" } },
            { locationDistrict: { $regex: finalSearch, $options: "i" } },
        ];
    }

    if (method) filter.procurementMethod = { $regex: method, $options: "i" };
    if (type) filter.ProcurementType = { $regex: type, $options: "i" };
    if (organization) filter.organization = { $regex: organization, $options: "i" };
    if (locationDistrict) filter.locationDistrict = { $regex: locationDistrict, $options: "i" };
    if (publicationDateTime) filter.publicationDateTime = { $regex: publicationDateTime, $options: "i" };
    if (description) filter.BriefDescriptionofWorks = { $regex: description, $options: "i" };

    return filter;
};

exports.getAllTenderIdsFromCollections = async (collection = null, searchTerm = "", method = "") => {
    if (collection === "live") {
        const filter = exports.getLiveTenderQuery({ search: searchTerm, method });
        const liveTenderIds = await LiveTender.find(filter, { tenderId: 1, _id: 0 }).lean();
        return liveTenderIds.map(t => t.tenderId).filter(id => id != null).sort((a, b) => a - b);
    }

    // Default: Fetch IDs from TenderIdCollection using filters (searchTerm, method)
    // and excluding already "used" IDs (IDs already in the Tender collection)
    const finalQuery = await getTenderIdQuery(searchTerm, method);
    const tenderIdCollectionIds = await TenderIdCollection.find(finalQuery, { tenderId: 1, _id: 0 }).lean();
    return tenderIdCollectionIds.map(t => t.tenderId).filter(id => id != null).sort((a, b) => a - b);
};

/**
 * Map a single raw JSON item (from uploaded JSON) to LiveTender fields.
 * Accepts both camelCase and the raw EGP field name variants.
 */
const mapJsonItemToTender = (item) => {
    const pubDate = item.publicationDateTime || item.publishingDate || item["Publishing Date"] || item["Publishing Date And Time"] || item["Publication Date Time"];
    const openDate = item.openingDateTime || item.closingDate || item["Closing Date"] || item["Closing Date And Time"] || item["Opening Date Time"];

    const toISO = (d) => {
        if (!d) return d;
        const parsed = new Date(d);
        return isNaN(parsed.getTime()) ? d : parsed.toISOString();
    };

    return {
        tenderId: item.tenderId || item["Tender ID"] || item["tender_id"] || item.id,
        BriefDescriptionofWorks: item.BriefDescriptionofWorks || item.title || item["Title"] || item["Procurement Nature Title"] || item["Brief Description of Works"],
        organization: item.organization || item["Organization"] || item["Ministry, Division, Organization, PE"],
        ProcurementType: item.ProcurementType || item.type || item["Type"] || item["Procurement Type"],
        procurementMethod: item.procurementMethod || item.method || item["Method"] || item["Procurement Method"],
        publicationDateTime: toISO(pubDate),
        openingDateTime: toISO(openDate),
        locationDistrict: item.locationDistrict || item.division || item["Division"] || item["Location (District)"],
    };
};

// ─── Create (single) ────────────────────────────────────────────────────────

exports.createLiveTender = async (data) => {
    // Normalize dates if present
    if (data.publicationDateTime) {
        const d = new Date(data.publicationDateTime);
        if (!isNaN(d.getTime())) data.publicationDateTime = d.toISOString();
    }
    if (data.openingDateTime) {
        const d = new Date(data.openingDateTime);
        if (!isNaN(d.getTime())) data.openingDateTime = d.toISOString();
    }
    const tender = await LiveTender.create(data);
    return tender;
};

// ─── Bulk create from JSON upload ───────────────────────────────────────────

exports.createFromJson = async (jsonArray) => {
    if (!Array.isArray(jsonArray) || jsonArray.length === 0) {
        throw new Error("JSON must be a non-empty array of tender objects.");
    }

    const mapped = jsonArray.map(mapJsonItemToTender);

    // Filter out entries without a tenderId
    const withIds = mapped.filter((t) => t.tenderId);

    if (!withIds.length) {
        throw new Error(
            "No valid tender entries found. Each item must have a 'tenderId' field."
        );
    }

    // ─── Duplicate Check ───
    const incomingIds = withIds.map(t => Number(t.tenderId));
    
    // Check only the LiveTender collection for duplicates
    // This allows IDs already in the general TenderIdCollection to be promoted to LiveTenders
    const existingInLive = await LiveTender.find(
        { tenderId: { $in: incomingIds } }, 
        { tenderId: 1, _id: 0 }
    ).lean();

    const existingIds = new Set(existingInLive.map(t => t.tenderId));

    const valid = withIds.filter(t => !existingIds.has(Number(t.tenderId)));
    const duplicateCount = withIds.length - valid.length;

    if (valid.length === 0) {
        return {
            inserted: 0,
            total: withIds.length,
            skipped: duplicateCount,
            message: "All tenders in the file already exist in the database."
        };
    }

    // Use ordered: false as a safety net, but "valid" should already be unique relative to DB
    const result = await LiveTender.insertMany(valid, {
        ordered: false,
        rawResult: true,
    });

    return {
        inserted: result.insertedCount,
        total: withIds.length,
        skipped: duplicateCount + (valid.length - result.insertedCount),
    };
};

// ─── Get all ────────────────────────────────────────────────────────────────

exports.getAllLiveTenders = async (query = {}) => {
    const {
        page = 1,
        limit = 50,
        search,
        method,
        type,
        sortBy = "createdAt",
        sortOrder = "desc",
        organization,
        locationDistrict,
        publicationDateTime
    } = query;

    const filter = exports.getLiveTenderQuery(query);

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

    const [tenders, total] = await Promise.all([
        LiveTender.find(filter).sort(sort).skip(skip).limit(parseInt(limit)),
        LiveTender.countDocuments(filter),
    ]);

    return {
        tenders,
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
    };
};

// ─── Get single ─────────────────────────────────────────────────────────────

exports.getSingleLiveTender = async (id) => {
    const tender = await LiveTender.findById(id);
    if (!tender) throw new Error("Live tender not found.");
    return tender;
};

exports.getLiveTenderByTenderId = async (tenderId) => {
    const tender = await LiveTender.findOne({ tenderId });
    if (!tender) throw new Error("Live tender not found.");
    return tender;
};

// ─── Update ─────────────────────────────────────────────────────────────────

exports.updateLiveTender = async (id, data) => {
    const tender = await LiveTender.findByIdAndUpdate(
        id,
        { $set: data },
        { new: true, runValidators: true }
    );
    if (!tender) throw new Error("Live tender not found.");
    return tender;
};

// ─── Delete ─────────────────────────────────────────────────────────────────

exports.deleteLiveTender = async (id) => {
    const tender = await LiveTender.findByIdAndDelete(id);
    if (!tender) throw new Error("Live tender not found.");
    return tender;
};

exports.deleteAllLiveTenders = async () => {
    const result = await LiveTender.deleteMany({});
    return result;
};

// ─── Stats ──────────────────────────────────────────────────────────────────

exports.getLiveTenderStats = async () => {
    // Only count tenders that open in the future
    const filter = {
        openingDateTime: { $gt: new Date().toISOString() }
    };

    const countAggr = await LiveTender.aggregate([
        { $match: filter },
        {
            $group: {
                _id: null,
                total: { $sum: 1 },
                ltm: {
                    $sum: { $cond: [{ $regexMatch: { input: { $ifNull: ["$procurementMethod", ""] }, regex: /LTM/i } }, 1, 0] }
                },
                otm: {
                    $sum: { $cond: [{ $regexMatch: { input: { $ifNull: ["$procurementMethod", ""] }, regex: /OTM/i } }, 1, 0] }
                },
                ostetm: {
                    $sum: { $cond: [{ $regexMatch: { input: { $ifNull: ["$procurementMethod", ""] }, regex: /OSTETM/i } }, 1, 0] }
                }
            }
        }
    ]);

    if (countAggr.length === 0) {
        return { total: 0, LTM: 0, OTM: 0, OSTETM: 0, others: 0 };
    }

    const res = countAggr[0];
    const others = res.total - res.ltm - res.otm - res.ostetm;

    return {
        total: res.total,
        LTM: res.ltm,
        OTM: res.otm,
        OSTETM: res.ostetm,
        others: others > 0 ? others : 0
    };
};
