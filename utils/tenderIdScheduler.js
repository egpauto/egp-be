const cron = require("node-cron");
const { archiveExpiredTenderIds } = require("./archiveExpiredTenderIds");





const tenderIdScheduler = () => {
  cron.schedule("50 23 * * *", () => {
    console.log("Running tender archive job at 12:10 PM");
    archiveExpiredTenderIds();
  }, {
    timezone: "Asia/Dhaka" 
  });
};

module.exports = tenderIdScheduler;
