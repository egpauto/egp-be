const mongoose = require("mongoose");

// Raw per-user activity event log (page views + service usage).
// Identity stored denormalized (numeric userId + email) to match how the rest
// of the app queries by userId and to avoid a User lookup on every batch.
const UserActivitySchema = mongoose.Schema(
  {
    userId: {
      type: Number,
      required: true,
      index: true,
    },
    email: {
      type: String,
    },
    type: {
      type: String,
      enum: ["page_view", "service_use"],
      required: true,
      index: true,
    },
    // page_view fields
    path: {
      type: String,
    },
    pageName: {
      type: String,
    },
    // service_use field, e.g. "create_job_order"
    service: {
      type: String,
    },
    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Most common query: activity for one user, newest first
UserActivitySchema.index({ userId: 1, createdAt: -1 });

// Auto-expire raw events after 90 days to bound collection growth
UserActivitySchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

const UserActivity = mongoose.model("UserActivity", UserActivitySchema);
module.exports = UserActivity;
