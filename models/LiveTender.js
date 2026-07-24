const mongoose = require("mongoose");

const LiveTenderSchema = new mongoose.Schema(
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
    { timestamps: true }
);

const LiveTender = mongoose.model("LiveTender", LiveTenderSchema);

LiveTenderSchema.index({ tenderId: 1 }, { unique: true });
LiveTenderSchema.index({ openingDateTime: 1 });
LiveTenderSchema.index({ procurementMethod: 1 });
LiveTenderSchema.index({ ProcurementType: 1 });
LiveTenderSchema.index({ organization: 1 });
LiveTenderSchema.index({ locationDistrict: 1 });
LiveTenderSchema.index({ publicationDateTime: 1 });

module.exports = LiveTender;
