const mongoose = require("mongoose");
const BOQItemSchema = require("./BOQItemSchema");



const BOQSchema = new mongoose.Schema(
  {
    tenderId: {
      type: Number,
      required: true,
    },
    items: [BOQItemSchema],
    tableName: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

const BOQ = mongoose.model("BOQ", BOQSchema);
module.exports = BOQ;
