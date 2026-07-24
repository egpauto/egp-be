const mongoose = require("mongoose");

const SORSchema = new mongoose.Schema(
  {
    departmentShortName: {
      type: String,
      
    },

    yearOfRate: {
      type: Number,
    },

    category: {
      type: String,
    },

    subCategory: {
      type: String,
    },

    subSubCategory: {
      type: String,
    },

    group_name: {
      type: String,
    },
    itemCode: {
      type: String,
    },

    description: {
      type: String,
    },

    unit: {
      type: String,
    },

    sourceOfRate: {
      type: String,
    },

    reference: {
      type: String,
    },

    attachment: {
      type: String, // store file URL or path
    },

    rate_1: { type: String },
    rate_2: { type: String },
    rate_3: { type: String },
    rate_4: { type: String },
    rate_5: { type: String },
    rate_6: { type: String },
  },
  {
    timestamps: true,
  },
);

const SOR = mongoose.model("SOR", SORSchema, "SOR");

module.exports = SOR;
