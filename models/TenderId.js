const mongoose = require("mongoose");

const TenderIdSchema = mongoose.Schema(
  {
    tenderId: {
      type: Number,
    },
    BriefDescriptionofWorks: {
      type: String,
    },
    organization: {
      type: String,
    },
    ProcurementType: {
      type: String,
    },
    procurementMethod: {
      type: String,
    },
    publicationDateTime: {
      type: String,
    },
    openingDateTime: {
      type: String,
    },
    locationDistrict: { type: String },
  },

  {
    timestamps: true,
  }
);

const TenderIdCollection = mongoose.model(
  "TenderIdCollection",
  TenderIdSchema,
  "tenderIdCollection"
);

TenderIdSchema.index({ tenderId: 1 }, { unique: true });

module.exports = TenderIdCollection;
