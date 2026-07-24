const mongoose = require("mongoose");

const TenderDataEntrySchema = mongoose.Schema(
  {
    tenderId: { type: Number, unique: true, required: true },
  },
  {
    timestamps: true,
  }
);

const TenderDataEntry = mongoose.model(
  "TenderDataEntry",
  TenderDataEntrySchema
);
module.exports = TenderDataEntry;
