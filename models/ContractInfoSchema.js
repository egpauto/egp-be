const mongoose = require("mongoose");

const ContractInformationSchema = mongoose.Schema(
  {
    companyId: String,
    companyId_Tender: String,
    tenderId: String,
    procurementType: String,         // works / goods
    procurementNature: String,
    procurementMethod: String,
    appId: String,
    budgetType: String,              // revenue / development
    development_partner: String,
    uniqueId: String,

    // Entity & Location
    ministry: String,
    organization: String,
    division: String,
    locationDistrict: String,
    LtmLicenseNameCode: String,

    // Procuring Entity (PE) Details
    procuringEntityName: String,
    PE_officialDesignation: String,
    PE_Address: String,
    PE_City: String,
    PE_Thana: String,
    PE_District: String,

    // Project & Work Details
    ProjectName: String,
    sourceOfFunds: String,
    packageNo: String,
    selectedTenderCategory: String,
    tender_subCategories: String,
    // Dynamic tender categories - stores category information as Array of Objects
    tenderCategories: [
      {
        subCategory: String,
        value: String
      }
    ],
    identificationOfLot: String,
    descriptionOfWorks: String,

    // Dates & Financials
    publicationDateTime: Date,
    openingDateTime: Date,
    estimatedCost: Number,
    jvca: String,
    ProjectCode: String,
    TentativeStartDate: Date,
    TentativeCompletionDate: Date,

    // Contract Dates & Values
    noaIssueDate: Date,
    contractSigningDate: Date,
    commencementDate: Date,
    contractStartDate: Date,
    intendedCompletionDate: Date,
    contractEndDate: Date,
    contractPeriodExtendedUpTo: Date,
    contractValue: Number,
    revisedContractValue: Number,

    // Contractor Data
    financialYear: String,
    nYear: String,
    Name_Of_Contractor: String,
    Role_in_Contract: String,         // 1, 2, 3 → Prime / Sub / Management
    Memo_Number_WCC: String,
    Memo_Date_WCC: Date,
    Bill_Payment_Date: Date,
    paymentAmount: Number,
    jvShare: Number,
    actualPaymentJvShare: Number,
    Status_Complite_ongoing: String,  // ongoing / completed
    workCompletationCertificateFileName: String,
    paymentCertificateFileName: String,

    // Works Tracking Fields
    RemainingWorks: Number,
    WorksInHand: Number,
    WorksInHandPerNYear: Number  // Works in Hand / N Year
  },
  {
    timestamps: true,
  }
);

// Performance optimization: Add indexes for frequently queried fields
ContractInformationSchema.index({ companyId: 1 });
ContractInformationSchema.index({ tenderId: 1 });
ContractInformationSchema.index({ uniqueId: 1 });
ContractInformationSchema.index({ companyId: 1, tenderId: 1 }); // Compound index for common queries

const ContractInformation = mongoose.model("ContractInformation", ContractInformationSchema);
module.exports = ContractInformation;
