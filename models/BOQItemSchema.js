const mongoose = require("mongoose");

const BOQItemSchema = new mongoose.Schema({
  itemNo: {
    type: Number,
    required: true,
  },
  group: {
    type: String,
  },
  itemCode: {
    type: String,
  },
  descriptionOfItem: {
    type: String,
  },
  measurement: {
    type: String,
  },
  unit: {
    type: String,
  },
  quantity: {
    type: Number,
  },
  unitPrice: {
    type: Number,
  },
  requiredDocument: {
    type: String,
  },
  fileName: {
    type: String,
  },
  division_no: {
    type: String,
  },
});
module.exports = BOQItemSchema;