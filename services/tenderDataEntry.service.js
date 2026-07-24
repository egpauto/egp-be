const TenderDataEntry = require("../models/TenderDataEntry");
const Tender = require("../models/Tender");
const TenderIdCollection = require("../models/TenderId");

exports.createTenderIdInDB = async (data) => {
  try {
    const result = await TenderDataEntry.create(data);
    return result;
  } catch (error) {
    console.error("Error saving user:", error);
    throw error;
  }
};

exports.getAllTendersAndFormatInDB = async (page, limit) => {
  const parsedLimit = parseInt(limit) || 10;
  const parsedPage = parseInt(page) || 1;
  const skip = (parsedPage - 1) * parsedLimit;
  const enteredTenderIds = await TenderDataEntry.find().distinct("tenderId");
  const tenders = await Tender.find({ tenderId: { $nin: enteredTenderIds } })
    .skip(skip)
    .limit(parsedLimit);
  const count = await Tender.countDocuments({
    tenderId: { $nin: enteredTenderIds },
  });
  const formattedTenders = tenders.map((t) => ({
    tender_id: Number(`${t.tenderId}`),
    procurement_type: t.procurementType,
    procurement_nature: t.procurementNature,
    procurement_method: t.procurementMethod,
    tender_status: t.tenderStatus,
    designation_of_official: `${
      t?.NameofOfficialInviting ? t?.NameofOfficialInviting + "," : ""
    }${t?.officialDesignation ? t?.officialDesignation + "," : ""} ${
      t?.Address ? t?.Address : ""
    } ${t?.Thana ? t?.Thana + "," : ""} ${t?.City ? t?.City : ""}`,
    ministry: t.ministry,
    organization: t.organization,
    division: t.division,
    procuring_entity_name: t.procuringEntityName,
    district: t.locationDistrict,
    project_name: t.projectName,
    source_of_funds: t.sourceOfFunds,
    package_no: t.packageNo,
    tender_category: t.tenderCategory,
    description_of_works: t.descriptionOfWorks,
    publication_date: t.publicationDateTime,
    last_selling_date: t.documentLastSelling,
    opening_date: t.openingDateTime,
    document_price: t.documentPrice,
    tender_security: t.tenderSecurity,
    estimated_cost: t.estimatedCost,
    types_of_similar_nature: t.typesOfSimilarNature,
    general_experience: t.generalExperience,
    jvca: t.jvca,
    similar_nature: t.similarNatureWork,
    turnover_amount: t.turnoverAmount,
    liquid_assets: t.liquidAssets,
    tender_capacity: t.tenderCapacity,
    working_location: t.workingLocation,
  }));
  return { formattedTenders, count };
};

exports.CreateTenderIdsInDB = async (dataArray) => {
  try {
    if (!Array.isArray(dataArray) || dataArray.length === 0) return { inserted: [], skipped: [] };

    // 1. Normalize and De-duplicate the incoming dataArray itself
    const normalizedMap = new Map();
    dataArray.forEach(item => {
      const tid = Number(item.tenderId);
      if (!isNaN(tid) && !normalizedMap.has(tid)) {
        normalizedMap.set(tid, { ...item, tenderId: tid });
      }
    });

    const uniqueIncoming = Array.from(normalizedMap.values());
    const incomingIds = Array.from(normalizedMap.keys());

    // 2. Find which of these IDs already exist in the database
    // Only check TenderIdCollection to ensure independent tracking from LiveTenders/Tenders
    const existingInTenderId = await TenderIdCollection.find({ tenderId: { $in: incomingIds } }).distinct("tenderId");

    const existingIdsSet = new Set(existingInTenderId.map(id => Number(id)));

    // 3. Filter only truly new entries
    const toInsert = uniqueIncoming.filter(item => !existingIdsSet.has(item.tenderId));
    
    // Calculate skipped: those in input but already in DB, plus internal duplicates in input
    const skippedIds = dataArray
      .map(item => Number(item.tenderId))
      .filter(tid => isNaN(tid) || existingIdsSet.has(tid) || (uniqueIncoming.find(u => u.tenderId === tid) === undefined));
    
    // Actually, skipped should probably just be the IDs that weren't inserted
    const insertedIds = new Set();

    if (toInsert.length > 0) {
      const result = await TenderIdCollection.insertMany(toInsert, { ordered: false });
      result.forEach(doc => insertedIds.add(doc.tenderId));
      
      const actuallySkipped = dataArray.filter(item => !insertedIds.has(Number(item.tenderId)));
      return { 
        inserted: result, 
        skipped: actuallySkipped 
      };
    } else {
      // If nothing to insert, throw the specific error the controller expects
      throw new Error("ALready Exists");
    }
  } catch (error) {
    if (error.name === 'BulkWriteError' || error.name === 'MongoBulkWriteError') {
      // If some succeeded despite our checks (race condition), handle it
      const inserted = error.insertedDocs || [];
      const insertedIds = new Set(inserted.map(d => Number(d.tenderId)));
      const actuallySkipped = dataArray.filter(item => !insertedIds.has(Number(item.tenderId)));
      return { inserted, skipped: actuallySkipped };
    }
    console.error("Bulk insert error:", error);
    throw error;
  }
};

exports.deleteTenderDataEntryFromDB = async (id) => {
  const result = await TenderDataEntry.deleteOne({ tenderId: id });
  return result;
};
