const mongoose = require("mongoose");

const TenderSchema = mongoose.Schema(
  {
    tenderId: { type: Number, unique: true, required: true },
    procurementType: { type: String },
    procurementNature: { type: String },
    procurementMethod: { type: String },
    tenderStatus: { type: String },
    officialDesignation: { type: String },
    ministry: { type: String },
    organization: { type: String },
    division: { type: String },
    procuringEntityName: { type: String },
    locationDistrict: { type: String },
    ProjectName: { type: String },
    sourceOfFunds: { type: String },
    packageNo: { type: String },
    tenderCategory: { type: String },
    selectedTenderCategory: { type: String },
    descriptionOfWorks: { type: String },
    publicationDateTime: { type: String },
    documentLastSelling: { type: String },
    openingDateTime: { type: String },
    documentPrice: { type: mongoose.Schema.Types.Mixed },
    tenderSecurity: { type: mongoose.Schema.Types.Mixed },
    estimatedCost: { type: mongoose.Schema.Types.Mixed },
    typesOfSimilarNature: { type: String },
    yearofsimilarexperience: { type: String },
    generalExperience: { type: String },
    jvca: { type: String },
    similarNatureWork: { type: String },
    turnoverAmount: { type: mongoose.Schema.Types.Mixed },
    liquidAssets: { type: mongoose.Schema.Types.Mixed },
    tenderCapacity: { type: mongoose.Schema.Types.Mixed },
    workingLocation: { type: String },
    department: { type: String },
    InvitationReferenceNo: { type: String },
    ProjectCode: { type: String },
    ProjectName: { type: String },
    TentativeStartDate: { type: String },
    TentativeCompletionDate: { type: String },
    NameofOfficialInviting: { type: String },
    Address: { type: String },
    City: { type: String },
    Thana: { type: String },
    District: { type: String },
    LtmLicenseNameCode: { type: String },
    ActivitytotalDays: { type: String },
    contentOfTender: { type: String },
    financialCriteria: { type: String },
    tds: { type: String },
    procuringEntityCode: { type: String },
    appId: { type: Number },
    budgetType: { type: String },
    identificationOfLot: { type: String },
    qualityCriteria: { type: String },
    tds_01: { type: String },
    tds_03: { type: String },
    tds_05: { type: String },
    tds_06: { type: String },
    tds_07: { type: String },
    tds_08: { type: String },
    tds_09: { type: String },
    tds_10: { type: String },
    tds_12: { type: String },
    tds_14: { type: String },
    tds_15: { type: String },
    tds_18: { type: String },
    tds_21: { type: String },
    scope_title: { type: String },
    scope_intro: { type: String },
    scope_details: { type: String },
    tender_subCategories: { type: String },
    // Dynamic tender categories - stores category information as Array of Objects
    tenderCategories: [
      {
        subCategory: String,
        value: String
      }
    ],
    doc_list_title: { type: String },
    doc_list_intro: { type: String },
    doc_list_details: { type: String },
    eligibilityOfTenderDocument: { type: String },
    development_partner: { type: String },
    skip: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

TenderSchema.index({ organization: 1 });
TenderSchema.index({ department: 1 });
TenderSchema.index({ procurementMethod: 1 });
TenderSchema.index({ procurementNature: 1 });
TenderSchema.index({ tenderCategory: 1 });
TenderSchema.index({ locationDistrict: 1 });
TenderSchema.index({ documentLastSelling: 1 });
TenderSchema.index({ openingDateTime: 1 });
TenderSchema.index({ skip: 1 });

const Tender = mongoose.model("Tender", TenderSchema);

module.exports = Tender;
