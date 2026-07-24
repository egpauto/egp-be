const mongoose = require("mongoose");

const BankDetailsSchema = mongoose.Schema(
  {
    user: {
      type: String,
      required: true,
      unique: true
    },
    bankName: {
      type: String,
      required: true,
    },
    branchName: {
      type: String,
      required: true,
    },
    branchAddress1: {
      type: String,
    },
    branchAddress2: {
      type: String,
    },
    branchAddress3: {
      type: String,
    },
    branchAddress4: {
      type: String,
    },
    creditCommitmentNo: {
      type: String,
      required: true,
    },
    officerName1: {
      type: String,
    },
    officerDeg1: {
      type: String,
    },
    officerName2: {
      type: String,
    },
    officerDeg2: {
      type: String,
    },
    officerName3: {
      type: String,
    },
    officerDeg3: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const BankDetails = mongoose.model("BankDetails", BankDetailsSchema);
module.exports = BankDetails;


