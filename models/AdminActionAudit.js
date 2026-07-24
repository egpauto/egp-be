const mongoose = require("mongoose");

const AdminActionAuditSchema = new mongoose.Schema(
  {
    actionId: { type: String, required: true, unique: true, index: true },
    actor: {
      userId: { type: Number, required: true },
      email: { type: String, required: true, lowercase: true },
      role: { type: String, required: true },
    },
    actionType: { type: String, required: true, index: true },
    target: { type: mongoose.Schema.Types.Mixed, required: true },
    before: { type: mongoose.Schema.Types.Mixed, required: true },
    after: { type: mongoose.Schema.Types.Mixed, required: true },
    reason: { type: String, required: true },
    source: { type: String, enum: ["ai_chat"], default: "ai_chat" },
    executedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

const rejectMutation = (next) => next(new Error("AdminActionAudit is append-only"));
AdminActionAuditSchema.pre("updateOne", rejectMutation);
AdminActionAuditSchema.pre("updateMany", rejectMutation);
AdminActionAuditSchema.pre("findOneAndUpdate", rejectMutation);
AdminActionAuditSchema.pre("deleteOne", rejectMutation);
AdminActionAuditSchema.pre("deleteMany", rejectMutation);
AdminActionAuditSchema.pre("findOneAndDelete", rejectMutation);

AdminActionAuditSchema.index({ "actor.email": 1, executedAt: -1 });

module.exports = mongoose.model("AdminActionAudit", AdminActionAuditSchema);