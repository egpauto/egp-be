const mongoose = require("mongoose");
const BOQItemSchema = require("./BOQItemSchema");

const TenderPreparationSchema = mongoose.Schema(
  {
    egpEmail: {
      type: String,
    },
    items: [BOQItemSchema],
    tableName: {
      type: String,
    },
    egpCompanyName: {
      type: String,
    },
    userMail: {
      type: String,
    },
    tenderId: {
      type: Number,
    },
    tenderType: {
      type: String,
      enum: ["OTM Goods", "OTM Works"],
    },
    tenderMethod: {
      type: String,
    },
    openingDateTime: {
      type: String,
    },
    jobOrder: {
      type: Number,
    },
    experienceContractId: {
      type: String,
      default: null,
    },

    // Financial Year Data
    FinancialYear1Name: {
      type: String,
    },
    FinancialYear1Amount: {
      type: Number,
    },
    FinancialYear2Name: {
      type: String,
    },
    FinancialYear2Amount: {
      type: Number,
    },
    FinancialYear3Name: {
      type: String,
    },
    FinancialYear3Amount: {
      type: Number,
    },
    FinancialYear4Name: {
      type: String,
    },
    FinancialYear4Amount: {
      type: Number,
    },
    FinancialYear5Name: {
      type: String,
    },
    FinancialYear5Amount: {
      type: Number,
    },
    AverageAnnualTurnover: {
      type: Number,
    },

    // TDS Year Fields
    tdsYearFinancial: {
      type: String,
    },
    tdsYearBest: {
      type: String,
    },

    tdsYearFinancialCapacity: {
      type: String,
    },
    proposeYear: {
      type: String,
    },

    // Maximum Value & Capacity Fields
    FinancialYearofMaximumvalue: {
      type: String,
    },
    Maximumvalue: {
      type: Number,
    },
    FinalAssessedTenderCapacity: {
      type: Number,
    },

    // Line of Credit and Pay Order Status
    lineOfCredit: {
      type: String,
      enum: ["Yes", "No"],
    },
    payOrderStatus: {
      type: String,
      enum: ["Yes", "No"],
    },

    status: {
      type: String,
      enum: ["under_preparation", "wait_for_submit", "submitted", "archived"],
      default: "under_preparation",
    },
    organization: { type: String },
    descriptionOfWorks: { type: String },
    locationDistrict: { type: String },
    documentLastSelling: { type: String },
    procurementType: { type: String },
    procurementNature: { type: String },
    procurementMethod: { type: String },
    createdDate: {
      type: Date,
      default: Date.now,
    },
  },

  {
    timestamps: true,
  },
);

const TenderPreparation = mongoose.model(
  "TenderPreparation",
  TenderPreparationSchema,
);
module.exports = TenderPreparation;
