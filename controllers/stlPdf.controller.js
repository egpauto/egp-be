const { parseStlPdf, updateStlData } = require("../services/stlPdf.service");
const StlPdfData = require("../models/StlPdfData");
const ArchivedTender = require("../models/ArchivedTender");
const Tender = require("../models/Tender");
const DailyNppiOverride = require("../models/DailyNppiOverride");

/**
 * @swagger
 * /api/v1/stl/parse-pdf:
 *   post:
 *     summary: Parse STL PDF and extract tender data
 *     description: Upload a PDF file containing tender opening report and extract bidder data
 *     tags: [STL]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - pdf
 *             properties:
 *               pdf:
 *                 type: string
 *                 format: binary
 *                 description: PDF file to parse
 *     responses:
 *       200:
 *         description: PDF parsed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: PDF parsed successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     bidders:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                           price:
 *                             type: string
 *                     totalBidders:
 *                       type: integer
 *                     storedDataId:
 *                       type: string
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

exports.parseStlPdf = async (req, res, next) => {
  try {
    // Validate file upload
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No PDF file uploaded. Please select a PDF file.",
      });
    }

    // Validate file buffer
    if (!req.file.buffer || req.file.buffer.length === 0) {
      return res.status(400).json({
        success: false,
        message: "PDF file is empty or corrupted",
      });
    }

    // pdfFilename: multer sets req.file.originalname from multipart; fallback to query/body/header if missing
    const pdfFilename =
      req.file.originalname ||
      req.query.pdfFilename ||
      (req.body && req.body.pdfFilename) ||
      req.get("X-PDF-Filename") ||
      "uploaded.pdf";

    console.log("=== PDF Upload Request ===");
    console.log("File info:", {
      filename: pdfFilename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      bufferLength: req.file.buffer?.length,
      userId: req.user?.userId || req.user?._id,
    });

    // Extract cost parameters from body or query
    const options = {
      estimateCost: parseFloat(req.body?.estimateCost || req.query?.estimateCost),
      officialCost: parseFloat(req.body?.officialCost || req.query?.officialCost),
      xoce: parseFloat(req.body?.xoce || req.query?.xoce),
      priceIndex: parseFloat(req.body?.priceIndex || req.query?.priceIndex),
      tenderId: req.body?.tenderId || req.query?.tenderId,
    };

    // Call service layer — pass numeric userId so uploadedBy stores a Number (matches schema)
    const result = await parseStlPdf(
      req.file.buffer,
      pdfFilename,
      req.user?.userId ? parseInt(req.user.userId, 10) : null,
      options
    );

    return res.status(200).json(result);
  } catch (error) {
    console.error("Error in parseStlPdf controller:", error);

    // Handle known errors
    if (error.message) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    // Handle unexpected errors
    return res.status(500).json({
      success: false,
      message: "Failed to parse PDF. Please try again.",
      error: process.env.NODE_ENV !== "production" ? error.message : undefined,
    });
  }
};

/**
 * @swagger
 * /api/v1/stl/all:
 *   get:
 *     summary: Get all STL PDF data
 *     description: Retrieve all parsed STL PDF records from database
 *     tags: [STL]
 *     responses:
 *       200:
 *         description: STL data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       pdfFileName:
 *                         type: string
 *                       extractedData:
 *                         type: array
 *                       uploadedAt:
 *                         type: string
 *                         format: date-time
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

exports.getAllStlData = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit) || 20, 1);
    const skip = (page - 1) * limit;

    const { district, organization, search } = req.query;

    // ── Build match stage ──
    const matchStage = {
      winner: { $exists: true, $nin: [null, ""] },
      winnerPrice: { $exists: true, $gt: 0 },
    };

    // If district/organization filter: find matching tenderIds first
    if ((district && district !== "all") || (organization && organization !== "all")) {
      const archivedFilter = {};
      if (district && district !== "all") archivedFilter.locationDistrict = district;
      if (organization && organization !== "all") archivedFilter.organization = organization;

      const matched = await ArchivedTender.find(archivedFilter)
        .select("tenderId -_id")
        .lean();
      const matchedIds = matched.map((t) => String(t.tenderId));
      matchStage.tenderId = { $in: matchedIds };
    }

    // Search filter
    if (search && search.trim()) {
      matchStage.$or = [
        { winner: { $regex: search.trim(), $options: "i" } },
        { tenderId: { $regex: search.trim(), $options: "i" } },
      ];
    }

    // ── Run count + paginated aggregation in parallel ──
    const [totalCount, data] = await Promise.all([
      StlPdfData.countDocuments(matchStage),
      StlPdfData.aggregate([
        { $match: matchStage },
        { $sort: { uploadedAt: -1 } },
        { $skip: skip },
        { $limit: limit },
        { $addFields: { tenderIdNum: { $toLong: "$tenderId" } } },
        {
          $lookup: {
            from: "archivedtenders",
            localField: "tenderIdNum",
            foreignField: "tenderId",
            as: "archivedInfo",
          },
        },
        {
          $set: {
            locationDistrict: {
              $ifNull: [{ $arrayElemAt: ["$archivedInfo.locationDistrict", 0] }, null],
            },
            organization: {
              $ifNull: [
                { $arrayElemAt: ["$archivedInfo.organization", 0] },
                "$organizationName",
                null,
              ],
            },
          },
        },
        { $project: { archivedInfo: 0 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      count: data.length,
      totalCount,
      page,
      totalPages: Math.ceil(totalCount / limit),
      data,
    });
  } catch (error) {
    console.error("Error in getAllStlData:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve STL data",
      error: error.message,
    });
  }
};

/**
 * GET /api/v1/stl/stats
 * Returns KPI metrics + district breakdown in ONE aggregation call
 */
exports.getStlStats = async (req, res) => {
  try {
    const baseMatch = {
      winner: { $exists: true, $nin: [null, ""] },
      winnerPrice: { $exists: true, $gt: 0 },
      estimateCost: { $gt: 0 },
    };

    const [kpiResult, districtResult] = await Promise.all([
      // KPI metrics — single document with all stats
      StlPdfData.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: null,
            totalCount: { $sum: 1 },
            minWinnerPrice: { $min: "$winnerPrice" },
            avgEstimate: { $avg: "$estimateCost" },
            lowestPct: {
              $min: {
                $multiply: [
                  { $divide: [{ $subtract: ["$estimateCost", "$winnerPrice"] }, "$estimateCost"] },
                  100,
                ],
              },
            },
            highestPct: {
              $max: {
                $multiply: [
                  { $divide: [{ $subtract: ["$estimateCost", "$winnerPrice"] }, "$estimateCost"] },
                  100,
                ],
              },
            },
            avgPct: {
              $avg: {
                $multiply: [
                  { $divide: [{ $subtract: ["$estimateCost", "$winnerPrice"] }, "$estimateCost"] },
                  100,
                ],
              },
            },
          },
        },
      ]),
      // District breakdown with $lookup
      StlPdfData.aggregate([
        { $match: baseMatch },
        { $addFields: { tenderIdNum: { $toLong: "$tenderId" } } },
        {
          $lookup: {
            from: "archivedtenders",
            localField: "tenderIdNum",
            foreignField: "tenderId",
            as: "archivedInfo",
          },
        },
        { $set: { locationDistrict: { $arrayElemAt: ["$archivedInfo.locationDistrict", 0] } } },
        { $match: { locationDistrict: { $ne: null } } },
        {
          $group: {
            _id: "$locationDistrict",
            count: { $sum: 1 },
            avgPct: {
              $avg: {
                $multiply: [
                  { $divide: [{ $subtract: ["$estimateCost", "$winnerPrice"] }, "$estimateCost"] },
                  100,
                ],
              },
            },
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    const kpi = kpiResult[0] || {};
    const districts = districtResult.map((d) => ({
      district: d._id,
      count: d.count,
      avgPct: parseFloat(d.avgPct.toFixed(2)),
    }));

    return res.status(200).json({
      success: true,
      data: {
        kpi: {
          totalCount: kpi.totalCount || 0,
          lowest: kpi.lowestPct != null ? parseFloat(kpi.lowestPct.toFixed(2)) : 0,
          avg: kpi.avgPct != null ? parseFloat(kpi.avgPct.toFixed(2)) : 0,
          highest: kpi.highestPct != null ? parseFloat(kpi.highestPct.toFixed(2)) : 0,
          avgEstimate: kpi.avgEstimate != null ? Math.round(kpi.avgEstimate) : 0,
          minWinnerPrice: kpi.minWinnerPrice || 0,
        },
        districts,
      },
    });
  } catch (error) {
    console.error("Error in getStlStats:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve STL stats",
      error: error.message,
    });
  }
};

/**
 * GET /api/v1/stl/daily-nppi-average
 * Returns daily average priceIndex (NPPI) grouped by Works/Goods procurementNature
 * for the last 90 days, plus 30-day average for KPI cards.
 */
exports.getDailyNppiAverage = async (req, res) => {
  try {
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

    const results = await StlPdfData.aggregate([
      // Stage 1: Filter completed STL records with priceIndex from last 90 days
      {
        $match: {
          winner: { $exists: true, $nin: [null, ""] },
          winnerPrice: { $exists: true, $gt: 0 },
          priceIndex: { $exists: true, $ne: null },
          uploadedAt: { $gte: ninetyDaysAgo },
        },
      },
      // Stage 2: Convert tenderId string to number + extract date only
      {
        $addFields: {
          tenderIdNum: { $toLong: "$tenderId" },
          dateOnly: {
            $dateToString: { format: "%Y-%m-%d", date: "$uploadedAt" },
          },
        },
      },
      // Stage 3: Lookup active tenders for procurementNature
      {
        $lookup: {
          from: "tenders",
          localField: "tenderIdNum",
          foreignField: "tenderId",
          as: "activeTender",
        },
      },
      // Stage 4: Lookup archived tenders for procurementNature
      {
        $lookup: {
          from: "archivedtenders",
          localField: "tenderIdNum",
          foreignField: "tenderId",
          as: "archivedTender",
        },
      },
      // Stage 5: Coalesce procurementNature (active first, archived fallback)
      {
        $addFields: {
          procurementNature: {
            $ifNull: [
              { $arrayElemAt: ["$activeTender.procurementNature", 0] },
              { $arrayElemAt: ["$archivedTender.procurementNature", 0] },
              "Unknown",
            ],
          },
        },
      },
      // Stage 6: Only keep Works and Goods
      {
        $match: {
          procurementNature: { $in: ["Works", "Goods"] },
        },
      },
      // Stage 7: Group by date + nature → average priceIndex
      {
        $group: {
          _id: { date: "$dateOnly", nature: "$procurementNature" },
          avgPriceIndex: { $avg: "$priceIndex" },
        },
      },
      // Stage 8: Sort by date descending
      { $sort: { "_id.date": -1 } },
    ]);

    // Post-process: pivot flat results into { date, works, goods } structure
    const dateMap = new Map();
    for (const row of results) {
      const { date, nature } = row._id;
      if (!dateMap.has(date)) {
        dateMap.set(date, { date, works: null, goods: null });
      }
      const entry = dateMap.get(date);
      const key = nature === "Works" ? "works" : "goods";
      entry[key] = parseFloat(row.avgPriceIndex.toFixed(4));
    }

    // Merge manual overrides from database
    const overrides = await DailyNppiOverride.find({
      date: { $gte: ninetyDaysAgo.toISOString().split("T")[0] }
    }).lean();

    for (const override of overrides) {
      const { date, procurementNature, priceIndex } = override;
      if (!dateMap.has(date)) {
        dateMap.set(date, { date, works: null, goods: null });
      }
      const entry = dateMap.get(date);
      const key = procurementNature === "Works" ? "works" : "goods";
      entry[key] = priceIndex;
    }

    // Sort by date descending
    const dailyData = Array.from(dateMap.values()).sort(
      (a, b) => b.date.localeCompare(a.date)
    );

    // Calculate 30-day average from the most recent 30 entries
    const last30 = dailyData.slice(0, 30);
    const worksValues = last30
      .filter((d) => d.works !== null)
      .map((d) => d.works);
    const goodsValues = last30
      .filter((d) => d.goods !== null)
      .map((d) => d.goods);

    const thirtyDayAverage = {
      works:
        worksValues.length > 0
          ? parseFloat(
              (worksValues.reduce((a, b) => a + b, 0) / worksValues.length).toFixed(4)
            )
          : 0,
      goods:
        goodsValues.length > 0
          ? parseFloat(
              (goodsValues.reduce((a, b) => a + b, 0) / goodsValues.length).toFixed(4)
            )
          : 0,
    };

    const asOfDate = dailyData.length > 0 ? dailyData[0].date : null;

    return res.status(200).json({
      success: true,
      data: {
        asOfDate,
        thirtyDayAverage,
        dailyData,
      },
    });
  } catch (error) {
    console.error("Error in getDailyNppiAverage:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve daily NPPI average",
      error: error.message,
    });
  }
};

exports.updateDailyNppiAverage = async (req, res) => {
  try {
    const { date, works, goods } = req.body;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Date is required.",
      });
    }

    // Update or delete override for Works
    if (works !== undefined) {
      if (works === null || works === "") {
        await DailyNppiOverride.deleteOne({ date, procurementNature: "Works" });
      } else {
        const val = parseFloat(works);
        if (isNaN(val)) {
          return res.status(400).json({ success: false, message: "Works value must be a number." });
        }
        await DailyNppiOverride.findOneAndUpdate(
          { date, procurementNature: "Works" },
          { $set: { priceIndex: val } },
          { upsert: true, new: true }
        );
      }
    }

    // Update or delete override for Goods
    if (goods !== undefined) {
      if (goods === null || goods === "") {
        await DailyNppiOverride.deleteOne({ date, procurementNature: "Goods" });
      } else {
        const val = parseFloat(goods);
        if (isNaN(val)) {
          return res.status(400).json({ success: false, message: "Goods value must be a number." });
        }
        await DailyNppiOverride.findOneAndUpdate(
          { date, procurementNature: "Goods" },
          { $set: { priceIndex: val } },
          { upsert: true, new: true }
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Daily NPPI averages updated successfully.",
    });
  } catch (error) {
    console.error("Error in updateDailyNppiAverage:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update daily NPPI average.",
      error: error.message,
    });
  }
};

/**
 * @swagger
 * /api/v1/stl/filter-options:
 *   get:
 *     summary: Get distinct districts and organizations for STL filters
 *     tags: [STL]
 */
exports.getStlFilterOptions = async (req, res) => {
  try {
    // Get all unique tenderIds from StlPdfData
    const allStl = await StlPdfData.find({}, { tenderId: 1 }).lean();
    const tenderIds = allStl
      .map((d) => Number(d.tenderId))
      .filter((id) => !isNaN(id));

    // Get distinct districts and organizations from archived tenders
    const [districts, organizations] = await Promise.all([
      ArchivedTender.distinct("locationDistrict", {
        tenderId: { $in: tenderIds },
        locationDistrict: { $ne: null, $ne: "" },
      }),
      ArchivedTender.distinct("organization", {
        tenderId: { $in: tenderIds },
        organization: { $ne: null, $ne: "" },
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        districts: districts.sort(),
        organizations: organizations.sort(),
      },
    });
  } catch (error) {
    console.error("Error in getStlFilterOptions:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve filter options",
      error: error.message,
    });
  }
};

/**
 * @swagger
 * /api/v1/stl/{id}:
 *   get:
 *     summary: Get STL PDF data by ID
 *     description: Retrieve specific STL PDF record by its ID
 *     tags: [STL]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: STL data ID
 *     responses:
 *       200:
 *         description: STL data retrieved successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

exports.getStlDataById = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await StlPdfData.findById(id);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "STL data not found",
      });
    }

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Error in getStlDataById:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve STL data",
      error: error.message,
    });
  }
};
exports.updateStlData = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const record = await StlPdfData.findById(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "STL calculation record not found",
      });
    }

    if (record.uploadedBy) {
      const recordOwner = parseInt(record.uploadedBy, 10);
      const requestingUser = parseInt(req.user?.userId, 10);
      if (!req.user || (recordOwner !== requestingUser && req.user.role !== "admin")) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: You do not have permission to update this calculation",
        });
      }
    }

    const result = await updateStlData(id, data);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getContractorPerformance = async (req, res) => {
  try {
    const { contractorName } = req.query;
    if (!contractorName || contractorName.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Contractor name is required (min 2 chars)",
      });
    }

    const regex = new RegExp(contractorName.trim(), "i");
    
    // Find all STL records where the contractor bid
    const records = await StlPdfData.find({
      $or: [
        { "bidders.name": regex },
        { "extractedData.nameOfTenderer": regex }
      ]
    }).lean();

    // Map each individual bid
    const bids = [];
    records.forEach((doc) => {
      // 1. Construct bidder list
      const biddersList = doc.bidders && doc.bidders.length > 0
        ? doc.bidders.map((b) => ({
            name: b.name,
            price: Number(b.price || b.finalPrice || b.quotedAmount || 0),
            qualified: b.qualified !== false,
          }))
        : (doc.extractedData || []).map((item) => ({
            name: item.nameOfTenderer || item.name || "",
            price: Number(item.quotedAmountWithDiscount || item.quotedAmountWithoutDiscount || item.price || 0),
            qualified: true,
          }));

      // 2. Get/Calculate SLT metric
      const xoceValue = Number(doc.estimateCost || doc.xoce || 0);
      const priceIndexValue = Number(doc.priceIndex != null ? doc.priceIndex : 0.9168);
      const x_nppi = xoceValue * priceIndexValue;

      const validPrices = biddersList
        .filter((b) => b.qualified)
        .map((b) => b.price)
        .filter((p) => !isNaN(p) && p > 0);

      let computedSlt = Number(doc.slt || 0);

      if (!computedSlt && validPrices.length > 0) {
        const n = validPrices.length;
        const total = validPrices.reduce((sum, p) => sum + p, 0);
        const computedXi = total / n;
        const computedWa = xoceValue * 0.2 + computedXi * 0.5 + x_nppi * 0.3;
        const variance = validPrices.reduce((sum, p) => sum + Math.pow(p - computedWa, 2), 0) / n;
        const computedSd = Math.sqrt(variance);
        computedSlt = computedWa - computedSd;
      }

      // 3. Evaluate responsiveness and ranking
      const evaluatedBidders = biddersList.map((b) => {
        const isAbove110 = b.price > xoceValue * 1.1;
        const isResponsive = b.qualified && b.price >= computedSlt && !isAbove110;
        return {
          ...b,
          isAbove110,
          isResponsive,
          rank: "-",
        };
      });

      const responsiveBidders = evaluatedBidders
        .map((b, i) => ({ b, i }))
        .filter((item) => item.b.isResponsive)
        .sort((a, b) => a.b.price - b.b.price);

      responsiveBidders.forEach((item, i) => {
        evaluatedBidders[item.i].rank = i + 1;
      });

      // 4. Find the matched bidder
      const matchedIdx = evaluatedBidders.findIndex((b) => regex.test(b.name));
      if (matchedIdx !== -1) {
        const evalBidder = evaluatedBidders[matchedIdx];
        const bidderName = evalBidder.name;
        const quotedRate = evalBidder.price;
        
        let percentLess = 0;
        if (xoceValue > 0) {
          percentLess = ((xoceValue - quotedRate) / xoceValue) * 100;
        }

        const isWinner = doc.winner && doc.winner.trim().toLowerCase() === bidderName.trim().toLowerCase();

        bids.push({
          tenderId: doc.tenderId,
          recordId: doc._id,
          organization: doc.organizationName || doc.organization || "N/A",
          contractorName: bidderName,
          quotedRate,
          oce: xoceValue,
          percentLess: Number(percentLess.toFixed(2)),
          rank: evalBidder.rank,
          qualified: evalBidder.qualified,
          isResponsive: evalBidder.isResponsive,
          isWinner: !!isWinner,
          date: doc.uploadedAt,
        });
      }
    });

    // Sort bids by date descending
    bids.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Calculate Summary Stats
    const totalBidsCount = bids.length;
    if (totalBidsCount === 0) {
      return res.status(200).json({
        success: true,
        data: {
          bids: [],
          summary: [],
          kpis: {
            avgLess: 0,
            avgResponsiveLess: 0,
            avgWinningLess: 0,
            totalBids: 0
          }
        }
      });
    }

    // Group by unique contractor name variant (exact case-sensitive matches)
    const groups = {};
    bids.forEach((bid) => {
      const name = bid.contractorName;
      if (!groups[name]) {
        groups[name] = {
          name,
          totalLessSum: 0,
          totalLessCount: 0,
          responsiveLessSum: 0,
          responsiveLessCount: 0,
          winningLessSum: 0,
          winningLessCount: 0,
          participations: 0,
          responsiveCount: 0,
          wins: 0,
          aboveOce: 0,
        };
      }
      
      const g = groups[name];
      g.participations += 1;
      
      const isOutlier = bid.percentLess < -50 || bid.percentLess > 50;
      if (!isOutlier) {
        g.totalLessSum += bid.percentLess;
        g.totalLessCount += 1;
      }
      
      if (bid.isResponsive) {
        g.responsiveCount += 1;
        if (!isOutlier) {
          g.responsiveLessSum += bid.percentLess;
          g.responsiveLessCount += 1;
        }
      }
      
      if (bid.isWinner) {
        g.wins += 1;
        if (!isOutlier) {
          g.winningLessSum += bid.percentLess;
          g.winningLessCount += 1;
        }
      }

      if (bid.quotedRate > bid.oce) {
        g.aboveOce += 1;
      }
    });

    const summary = Object.values(groups).map((g) => {
      const avgLess = g.totalLessCount > 0 ? (g.totalLessSum / g.totalLessCount) : 0;
      const avgResponsive = g.responsiveLessCount > 0 ? (g.responsiveLessSum / g.responsiveLessCount) : 0;
      const avgWinning = g.winningLessCount > 0 ? (g.winningLessSum / g.winningLessCount) : 0;
      const winRate = g.participations > 0 ? ((g.wins / g.participations) * 100) : 0;
      
      return {
        contractorName: g.name,
        avgLess: Number(avgLess.toFixed(2)),
        avgResponsive: Number(avgResponsive.toFixed(2)),
        avgWinning: Number(avgWinning.toFixed(2)),
        participations: g.participations,
        responsiveCount: g.responsiveCount,
        responsivePercent: g.participations > 0 ? Number(((g.responsiveCount / g.participations) * 100).toFixed(1)) : 0,
        wins: g.wins,
        winPercent: g.participations > 0 ? Number(((g.wins / g.participations) * 100).toFixed(1)) : 0,
        aboveOce: g.aboveOce,
        aboveOcePercent: g.participations > 0 ? Number(((g.aboveOce / g.participations) * 100).toFixed(1)) : 0,
        winRate: Number(winRate.toFixed(1)),
      };
    });

    // KPI Metrics across all bids (excluding outliers)
    const validLess = bids.filter(b => b.percentLess >= -50 && b.percentLess <= 50).map((b) => b.percentLess);
    const validResponsiveLess = bids.filter((b) => b.isResponsive && b.percentLess >= -50 && b.percentLess <= 50).map((b) => b.percentLess);
    const validWinningLess = bids.filter((b) => b.isWinner && b.percentLess >= -50 && b.percentLess <= 50).map((b) => b.percentLess);

    const avgLessAll = validLess.length > 0 ? (validLess.reduce((sum, val) => sum + val, 0) / validLess.length) : 0;
    const avgLessResp = validResponsiveLess.length > 0 ? (validResponsiveLess.reduce((sum, val) => sum + val, 0) / validResponsiveLess.length) : 0;
    const avgLessWin = validWinningLess.length > 0 ? (validWinningLess.reduce((sum, val) => sum + val, 0) / validWinningLess.length) : 0;

    const kpis = {
      avgLess: Number(avgLessAll.toFixed(2)),
      avgResponsiveLess: Number(avgLessResp.toFixed(2)),
      avgWinningLess: Number(avgLessWin.toFixed(2)),
      totalBids: totalBidsCount,
    };

    res.status(200).json({
      success: true,
      data: {
        bids,
        summary,
        kpis,
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getMyStlCalculations = async (req, res) => {
  try {
    // Guard: req.user must exist (authenticate middleware ensures this, but be safe)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please log in.",
      });
    }

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit) || 20, 1);
    const skip = (page - 1) * limit;
    const { search } = req.query;

    // Parse userId safely — JWT stores userId as a Number (custom field, NOT MongoDB _id)
    const userId = parseInt(req.user.userId, 10);

    console.log("[getMyStlCalculations] req.user:", req.user, "| parsed userId:", userId);

    if (isNaN(userId)) {
      console.error("[getMyStlCalculations] userId is NaN. JWT payload:", req.user);
      return res.status(400).json({
        success: false,
        message: "Invalid user session. Please log out and log in again.",
      });
    }

    const matchStage = {
      uploadedBy: userId,
    };

    if (search && search.trim()) {
      matchStage.$or = [
        { winner: { $regex: search.trim(), $options: "i" } },
        { tenderId: { $regex: search.trim(), $options: "i" } },
        { pdfFilename: { $regex: search.trim(), $options: "i" } },
        { organizationName: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const [totalCount, data] = await Promise.all([
      StlPdfData.countDocuments(matchStage),
      StlPdfData.find(matchStage)
        .sort({ uploadedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      count: data.length,
      totalCount,
      page,
      totalPages: Math.ceil(totalCount / limit),
      data,
    });
  } catch (error) {
    console.error("[getMyStlCalculations] Error:", error.name, error.message);
    // CastError means schema type mismatch — return empty instead of 500
    if (error.name === "CastError") {
      return res.status(200).json({
        success: true,
        count: 0,
        totalCount: 0,
        page: 1,
        totalPages: 0,
        data: [],
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your STL calculations",
      error: error.message,
    });
  }
};

