const mongoose = require("mongoose");

const ArchiveTenderIdSchema = mongoose.Schema(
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
  },

  {
    timestamps: true,
  }
);

const ArchiveTenderIds = mongoose.model("ArchiveTenderId", ArchiveTenderIdSchema, "archiveTenderIds");
module.exports = ArchiveTenderIds;


