const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "assistant"],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const aiChatSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: Number,
      required: true,
      index: true,
    },
    email: {
      type: String,
    },
    title: {
      type: String,
      default: "New Chat",
      maxlength: 100,
    },
    messages: {
      type: [messageSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient lookups of a user's sessions sorted by latest
aiChatSessionSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model("AIChatSession", aiChatSessionSchema);
