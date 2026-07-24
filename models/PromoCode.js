const mongoose = require("mongoose");

const PromoCodeSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    code: {
      type: String,
      required: true,
      unique:true,
    },
    percent: {
      type: Number,
      required: true,
    },
    isValidate: {
      type: Boolean,
      default: true,
    },
    deadline: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const PromoCode = mongoose.model("PromoCode", PromoCodeSchema);
module.exports = PromoCode;

