const cron = require("node-cron");
const { archiveExpiredTenders } = require("./archiveExpiredTenders");




const scheduler = () => {
  cron.schedule("59 23 * * *", () => {
    console.log("Running tender archive job at 11:59 PM");
    archiveExpiredTenders();
  }, {
    timezone: "Asia/Dhaka" 
  });
};

module.exports = scheduler;
