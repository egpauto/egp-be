const mongoose = require("mongoose");

const StlPdfDataSchema = mongoose.Schema(
  {
    pdfFilename: { type: String, default: "uploaded.pdf" },
    extractedData: [
      {
        serialNo: { type: String },
        nameOfTenderer: { type: String },
        quotedAmountWithoutDiscount: { type: Number },
        discountPercentage: { type: Number },
        discountAmount: { type: Number },
        quotedAmountWithDiscount: { type: Number },
      },
    ],
    uploadedAt: { type: Date, default: Date.now },
    // Stores the user's custom numeric userId from JWT (NOT MongoDB _id)
    uploadedBy: { type: Number, index: true },
    tenderId: { type: String },
    organizationName: { type: String },
    estimateCost: { type: Number },
    xoce: { type: Number }, // Alias for estimateCost
    priceIndex: { type: Number },
    // Calculation results
    xi: { type: Number },
    wa: { type: Number },
    sd: { type: Number },
    slt: { type: Number },
    winner: { type: String },
    winnerPrice: { type: Number },
    // Modern bidder list with responsiveness and rankings
    bidders: [
      {
        name: { type: String },
        price: { type: Number },
        finalPrice: { type: Number },
        quotedAmount: { type: Number },
        qualified: { type: Boolean, default: true },
        isResponsive: { type: Boolean },
        rank: { type: mongoose.Schema.Types.Mixed }, // Number or '-'
      },
    ],
  },
  { timestamps: true }
);

// ─── Indexes for fast querying ──────────────────────────────
StlPdfDataSchema.index({ winner: 1, winnerPrice: 1 });
StlPdfDataSchema.index({ uploadedAt: -1 });
StlPdfDataSchema.index({ winner: 1, winnerPrice: 1, uploadedAt: -1 });
StlPdfDataSchema.index({ tenderId: 1 });

const StlPdfData = mongoose.model("StlPdfData", StlPdfDataSchema);

module.exports = StlPdfData;
