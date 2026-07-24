const mongoose = require("mongoose");

const DailyNppiOverrideSchema = new mongoose.Schema(
  {
    date: { type: String, required: true }, // Format: "YYYY-MM-DD"
    procurementNature: { type: String, required: true }, // "Works" or "Goods"
    priceIndex: { type: Number, required: true },
  },
  { timestamps: true }
);

// Unique compound index so that we only have one override per date + nature
DailyNppiOverrideSchema.index({ date: 1, procurementNature: 1 }, { unique: true });

const DailyNppiOverride = mongoose.model("DailyNppiOverride", DailyNppiOverrideSchema);

module.exports = DailyNppiOverride;
