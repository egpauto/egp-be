const mongoose = require("mongoose");

const JobOrderCartSchema = mongoose.Schema(
  {
    userMail: {
      type: String,
      required: true,
    },
    egpMail: {
      type: String,
      required: true,
    },
    tenderId: {
      type: String,
      required: true,
    },
    SLOfCredit: {
      type: String,
      // required: true,
    },
    liquidAssetsTenderAmount: {
      type: Number,
      // required: true,
    },
    bankName: {
      type: String,
      // required: true,
    },
    other1Map: {
      type: String,
      default: "no",
      // required: true,
    },
    other2Map: {
      type: String,
    },
    serviceId: {
      type: String,
      required: true,
    },
    serviceName: {
      type: String,
      required: true,
    },
    servicePrice: {
      type: String,
      required: true,
    },
    isUpToDate: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      default: "waiting",
    },
    jobId: {
      type: String,
      required: true,
    },
    file: {
      data: Buffer,
      fileName: String,
      mimeType: String,
    },
    equipment: {
      type: String,
      required: false,  // optional field
    },
    manpower: {
      type: String,
      required: false,  // optional field
    },
    activityDate1: {
      type: Number,
      required: false,  // optional field
    },
    activityDate2: {
      type: Number,
      required: false,  // optional field
    },
  },
  {
    timestamps: true,
  }
);

const JobOrderCart = mongoose.model("JobOrderCart", JobOrderCartSchema);
module.exports = JobOrderCart;
