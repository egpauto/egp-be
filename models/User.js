const mongoose = require("mongoose");
const validator = require("validator");

const UserSchema = mongoose.Schema(
  {
    userId: {
      type: Number,
      required: false, // Optional for Google Auth, can be generated later
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true, // Allows null/undefined values to be ignored by the unique index
    },
    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },
    name: {
      type: String,
      maxLength: [100, "Name is too large"],
      required: true,
    },
    address: {
      type: String,
      default: "N/A",
    },

    district: {
      type: [String],
      default: [],
    },

    profile: {
      type: String,
      validate: {
        validator: (value) =>
          validator.isURL(value, {
            protocols: ["http", "https"],
            require_tld: true,
            require_protocol: true,
          }),

        message: "Invalid image URL",
      },
    },

    phone: {
      type: String,
      required: false, // Optional for Google Auth
    },

    whatsApp: {
      type: String,
      required: false, // Optional for Google Auth
    },
    password: {
      type: String,
      required: false, // Optional for Google Auth
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    role: {
      type: String,
      enum: ["moderator", "admin", "user", "guest","user_agent","tti_agent"],
      default: "user_agent",
    },
    wallet: {
      balance: {
        type: Number,
        default: 100,
      },
      coins: {
        type: Number,
        default: 10,
      },
    },
    resetPasswordToken: {
      type: String,
    },
    resetPasswordExpires: {
      type: Date,
    },
    refreshTokens: [
      {
        token: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      }
    ],
    isProfileComplete: {
      type: Boolean,
      default: true, // local sign-up users are complete; new Google users will have this set to false
    },
    categories: {
      type: [String],
      default: [],
    },
    departments: {
      type: [String],
      default: [],
    },
    savedTenders: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Tender",
      default: [],
    },
  },

  {
    timestamps: true,
  }
);

const User = mongoose.model("User", UserSchema);
module.exports = User;
