const mongoose = require("mongoose");

const PendingAdminActionSchema = new mongoose.Schema(
  {
    actionId: { type: String, required: true, unique: true, index: true },
    adminUserId: { type: Number, required: true, index: true },
    adminEmail: { type: String, required: true, lowercase: true, index: true },
    actionType: {
      type: String,
      required: true,
      enum: [
        "adjust_user_wallet",
        "change_user_role",
        "change_order_status",
        "update_tender_field",
        "set_migration_status",
        "set_promo_status",
      ],
    },
    arguments: { type: mongoose.Schema.Types.Mixed, required: true },
    preview: { type: mongoose.Schema.Types.Mixed, required: true },
    confirmationHash: { type: String, required: true, select: false },
    status: {
      type: String,
      enum: ["pending", "executing", "executed", "expired", "cancelled", "failed"],
      default: "pending",
      index: true,
    },
    expiresAt: { type: Date, required: true },
    confirmationAttempts: { type: Number, default: 0, min: 0, max: 5 },
    confirmedAt: Date,
    executedAt: Date,
    failureReason: String,
  },
  { timestamps: true }
);

PendingAdminActionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 24 * 60 * 60 });
PendingAdminActionSchema.index({ adminEmail: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model("PendingAdminAction", PendingAdminActionSchema);