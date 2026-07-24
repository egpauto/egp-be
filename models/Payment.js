const mongoose = require("mongoose");

const PaymentSchema = mongoose.Schema(
  {
    wallet: {
      type: Number,
      required: true,
    },
    transactionId: {
      type: String,
      unique:true,
      required: true,
      
    },
    transactionType: {
      type: String,
      required: true,
    },
    transactionAmount: {
      type: Number,
      required: true,
    },
    transactionReference: {
      type: String,
      required: true,
    },
    others: {
      type: String,
      required: true,
    },
  },

  {
    timestamps: true,
  }
);

const Payment = mongoose.model("Payment", PaymentSchema);
module.exports = Payment;
