const ArchivedTender = require("../models/ArchivedTender");
const Tender = require("../models/Tender");
let lastRunTime = null;


const archiveExpiredTenders = async () => {
  const now = new Date();
  lastRunTime = now;
  const todayISO = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const allTenders = await Tender.find(); // Load all tenders
  const expiredTenders = allTenders.filter((t) => {
    const openingDate = new Date(t.openingDateTime);
    return openingDate <= now;
  });

  if (expiredTenders.length === 0) return;

  await ArchivedTender.insertMany(expiredTenders);

  const idsToDelete = expiredTenders.map((t) => t._id);
  await Tender.deleteMany({ _id: { $in: idsToDelete } });

  console.log(`${expiredTenders.length} tenders archived successfully.`);
  return lastRunTime;
};
const getLastRunTime = () => lastRunTime;
module.exports = { archiveExpiredTenders, getLastRunTime };
