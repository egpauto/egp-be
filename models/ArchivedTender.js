const mongoose = require("mongoose");


const TenderSchema = mongoose.Schema(
  {
    tenderId: { type: Number,  required: true },
    procurementType: { type: String },
    procurementNature: { type: String },
    procurementMethod: { type: String },
    tenderStatus: { type: String },
    officialDesignation: { type: String },
    ministry: { type: String },
    organization: { type: String },
    division: { type: String },
    procuringEntityName: { type: String },
    locationDistrict: { type: String },
    projectName: { type: String },
    sourceOfFunds: { type: String },
    packageNo: { type: String },
    tenderCategory: { type: String },
    descriptionOfWorks: { type: String },
    publicationDateTime: { type: String },
    documentLastSelling: { type: String },
    openingDateTime: { type: String },
    documentPrice: { type: mongoose.Schema.Types.Mixed },
    tenderSecurity: { type: mongoose.Schema.Types.Mixed },
    estimatedCost: { type: mongoose.Schema.Types.Mixed },
    typesOfSimilarNature: { type: String },
    generalExperience: { type: String },
    jvca: { type: String },
    similarNatureWork: { type: String },
    turnoverAmount: { type:mongoose.Schema.Types.Mixed  },
    liquidAssets: { type: mongoose.Schema.Types.Mixed },
    tenderCapacity: { type: mongoose.Schema.Types.Mixed },
    workingLocation: { type: String },
    department: { type: String },
  },
  {
    timestamps: true,
  }
);

// ─── Indexes for fast JOIN with STL data ────────────────────
TenderSchema.index({ tenderId: 1 });
TenderSchema.index({ tenderId: 1, locationDistrict: 1, organization: 1 });

const ArchivedTender = mongoose.model('ArchivedTender', TenderSchema);
module.exports = ArchivedTender;
