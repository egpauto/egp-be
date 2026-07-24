const mongoose = require("mongoose");

const TTITenderSchema = mongoose.Schema(
  {
    tenderId: { type: Number,  required: true },
  },
  {
    timestamps: true,
  }
);

const TTITender = mongoose.model("TTITender", TTITenderSchema);

module.exports = TTITender;
