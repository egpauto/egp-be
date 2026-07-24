const Tender = require("../models/Tender");
const TTITender = require("../models/TTITender");

exports.createTenderIdForTTIInDB = async (data) => {
  try {
    const result = await TTITender.create(data);
    return result;
  } catch (error) {
    console.error("Error saving tender Id:", error);
    throw error;
  }
};

exports.getAllTendersAndFormatForTTIInDB = async (page, limit) => {
  const parsedLimit = parseInt(limit) || 10;
  const parsedPage = parseInt(page) || 1;
  const skip = (parsedPage - 1) * parsedLimit;
  const enteredTenderIds = await TTITender.find().distinct("tenderId");
  const filter = {
    tenderId: { $nin: enteredTenderIds },
    tender_subCategories: {
      $exists: true,
      $ne: null,
      $nin: [
        "",
        " ",
        "undefined",
        "Undefined",
        "UNDEFINED",
        "test",
        "0",
        0,
        "TEST",
        "Test",
        "none",
        "NA",
        "A",
        "n/a",
        "not applicable",
        "NOT APPLICABLE",
      ],
    },
  };
  //    const skippedTenders = await Tender.find({
  //     tenderId: { $nin: enteredTenderIds },
  //     $or: [
  //       { tenderCategory: { $exists: false } },
  //       { tenderCategory: null },
  //       { tenderCategory: "" },
  //       { tenderCategory: " " },
  //     ],
  //   });
  const tenders = await Tender.find(filter).skip(skip).limit(parsedLimit);
  const count = await Tender.countDocuments(filter);

  const formattedTenders = tenders.map((t) => ({
    tenderId: Number(`${t.tenderId}`),
    organizationName: t.organization,
    procuringEntity: t.procuringEntityName,
    procurementType: t.procurementType,
    procurementNature: t.procurementNature,
    projectName: t.ProjectName,
    sourceOfFunds: `${t.sourceOfFunds} ${t.budgetType && `(${t.budgetType})`} ${t.development_partner && `(${t.development_partner})`}`,
    description: t.descriptionOfWorks,
    procurementMethod: t.procurementMethod,
    package_no: t.packageNo,
    tenderCategory: t.selectedTenderCategory,
    publishDate: t.publicationDateTime,
    security: t.tenderSecurity,
    financialCriteria: `${t.tds_01 === "15.Experience Criteria" ? `${t.tds_06}` : ""
      } 
    ${t.tds_01 === "15. Experience Criteria"
        ? `${t.tds_06}  ${t.tds_08 ? `\n${t.tds_08}` : ""}`
        : ""
      }
    ${t.tds_01 === "9. Experience Criteria"
        ? `${t.tds_06}  ${t.tds_08 ? `\n${t.tds_08}` : ""}  ${t.tds_10 ? `\n${t.tds_10}` : ""
        }`
        : ""
      }
    ${t.tds_01 === "14. Experience Criteria"
        ? `${t.tds_07}  ${t.tds_09 ? `\n${t.tds_09}` : ""}  ${t.tds_10 ? `\n${t.tds_10}` : ""
        }`
        : ""
      }
    ${t.eligibilityOfTenderDocument
        ? ` ${t.eligibilityOfTenderDocument
          ? `\n${t.eligibilityOfTenderDocument}`
          : ""
        }`
        : ""
      }
    `,
    jvca: `${t.tds_14 === "19. Joint Venture, Consortium or Association (JVCA)"
      ? "YES"
      : "NO"
      } `,
    contentOfTender: `${t.contentOfTender ? `\n${t.contentOfTender}` : ""} ${t.scope_intro ? `\n${t.scope_intro}` : ""
      } ${t.scope_details ? `\n${t.scope_details}` : ""} ${t.doc_list_details ? `\n${t.doc_list_details}` : ""
      }`,
    app: t.estimatedCost,
    tender_subCategories: t.tender_subCategories,
    experienceCriteria: `${t.tds_01 === "15.Experience Criteria" ? `${t.tds_03}` : ""
      } 
    ${t.tds_01 === "15. Experience Criteria" ? `${t.tds_03}` : ""}
    ${t.tds_01 === "9. Experience Criteria" ? `${t.tds_03}` : ""}
    ${t.tds_01 === "14. Experience Criteria"
        ? `${t.tds_03}  ${t.tds_05 ? `${t.tds_05}` : ""}`
        : ""
      }
    `,
    location: t.locationDistrict,
    deadline: t.documentLastSelling,
    doc_fee: t.documentPrice,
    tenderSource: "E-GP",
    tenderType: "free",
    tds_01: t.tds_01,
  }));

  return { formattedTenders, count };
};
