const liveTenderService = require("../services/liveTender.service");

// ─── Create single ───────────────────────────────────────────────────────────
exports.createLiveTender = async (req, res) => {
    try {
        const tender = await liveTenderService.createLiveTender(req.body);
        res.status(201).json({ success: true, message: "Live tender created.", data: tender });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ─── Bulk create from JSON upload ────────────────────────────────────────────
exports.createFromJson = async (req, res) => {
    try {
        const jsonData = req.body;

        // Accept: array at root, or { tenders: [...] }, or { data: [...] }
        const arr = Array.isArray(jsonData)
            ? jsonData
            : jsonData.tenders || jsonData.data || jsonData.liveTenders;

        if (!arr) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a JSON array or an object with a 'tenders' / 'data' key.",
            });
        }

        const result = await liveTenderService.createFromJson(arr);
        res.status(201).json({
            success: true,
            message: `Imported ${result.inserted} tender(s). Skipped ${result.skipped} duplicate(s).`,
            data: result,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ─── Get all ─────────────────────────────────────────────────────────────────
exports.getAllLiveTenders = async (req, res) => {
    try {
        const result = await liveTenderService.getAllLiveTenders(req.query);
        res.status(200).json({ success: true, ...result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ─── Get single by MongoDB _id ───────────────────────────────────────────────
exports.getSingleLiveTender = async (req, res) => {
    try {
        const tender = await liveTenderService.getSingleLiveTender(req.params.id);
        res.status(200).json({ success: true, data: tender });
    } catch (error) {
        res.status(404).json({ success: false, message: error.message });
    }
};

// ─── Get single by tenderId ───────────────────────────────────────────────────
exports.getLiveTenderByTenderId = async (req, res) => {
    try {
        const tender = await liveTenderService.getLiveTenderByTenderId(req.params.tenderId);
        res.status(200).json({ success: true, data: tender });
    } catch (error) {
        res.status(404).json({ success: false, message: error.message });
    }
};

// ─── Update (PATCH / PUT) ────────────────────────────────────────────────────
exports.updateLiveTender = async (req, res) => {
    try {
        const tender = await liveTenderService.updateLiveTender(req.params.id, req.body);
        res.status(200).json({ success: true, message: "Live tender updated.", data: tender });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ─── Delete single ───────────────────────────────────────────────────────────
exports.deleteLiveTender = async (req, res) => {
    try {
        await liveTenderService.deleteLiveTender(req.params.id);
        res.status(200).json({ success: true, message: "Live tender deleted." });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteAllLiveTenders = async (req, res) => {
    try {
        const result = await liveTenderService.deleteAllLiveTenders();
        res.status(200).json({
            success: true,
            message: `Deleted ${result.deletedCount} live tender(s).`,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ─── Stats ───────────────────────────────────────────────────────────────────

exports.getLiveTenderStats = async (req, res) => {
    try {
        const stats = await liveTenderService.getLiveTenderStats();
        res.status(200).json({ success: true, data: stats });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.exportTenderIds = async (req, res) => {
    try {
        const { collection, searchTerm, method } = req.query;
        const result = await liveTenderService.getAllTenderIdsFromCollections(collection, searchTerm, method);
        res.status(200).json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
