const ArchiveTenderIds = require("../models/ArchiveTenderIds");
const TenderIdCollection = require("../models/TenderId");
let lastRunTime = null;

const archiveExpiredTenderIds = async () => {
  const now = new Date();
  lastRunTime = now;
  const todayISO = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const allTenders = await TenderIdCollection.find();
  const expiredTenders = allTenders.filter((t) => {
    const openingDate = new Date(t.openingDateTime);
    return openingDate <= now;
  });

  if (expiredTenders.length === 0) return;
  const tendersToArchive = expiredTenders.map(
    ({tenderId, openingDateTime, publicationDateTime }) => ({
      tenderId,
      openingDateTime,
      publicationDateTime,
    })
  );

   const result =  await ArchiveTenderIds.insertMany(tendersToArchive);
  const idsToDelete = expiredTenders.map((t) => t._id);
    await TenderIdCollection.deleteMany({ _id: { $in: idsToDelete } });
  console.log(`${expiredTenders.length} tenders archived successfully.`);
  return lastRunTime;
};
const getLastRunTimeTenderIds = () => lastRunTime;
module.exports = { archiveExpiredTenderIds, getLastRunTimeTenderIds };
