const mongoose = require("mongoose");

const JobOrderSchema = mongoose.Schema(
  {
    jobOrders: [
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
          type: String,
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
          type: Number,
          required: true,
        },
        jobId: {
          type: Number,
          // required: true,
        },
        orderId: {
          type: Number,
          // required: true,
        },
        isUpToDate: {
          type: Boolean,
          default: false,
        },
        status: {
          type: String,
          required:true
        },
        activityDate1: {
          type: Number,
          required: false,
        },
        activityDate2: {
          type: Number,
          required: false,
        },
      },
    ],
    user: {
      type: String,
      required: true,
    },
    totalPrice: {
      type: String,
      required: true,
    },
    orderId: {
      type: Number,
      required: true,
    },
    remainingBalance: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      default: "processing",
    },
   
  },
  {
    timestamps: true,
  }
);

const JobOrder = mongoose.model("JobOrder", JobOrderSchema);
module.exports = JobOrder;
