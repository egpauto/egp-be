const { getLastRunTime } = require("../utils/archiveExpiredTenders");
const { getLastRunTimeTenderIds } = require("../utils/archiveExpiredTenderIds");

exports.getScheduleStatus = (req, res) => {
    const lastRun = getLastRunTime();
    if (lastRun) {
        res.json({
            message: "Scheduler has run.",
            lastRun: lastRun.toISOString()
        });
    } else {
        res.json({
            message: "Scheduler has not run yet.",
        });
    }
};

exports.getTenderIdScheduleStatus = (req, res) => {
    const lastRun = getLastRunTimeTenderIds();
    if (lastRun) {
        res.json({
            message: "Scheduler has run.",
            lastRun: lastRun.toISOString()
        });
    } else {
        res.json({
            message: "Scheduler has not run yet.",
        });
    }
};
