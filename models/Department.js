const mongoose = require("mongoose");

const DepartmentSchema = mongoose.Schema(
  {
    organization: {
      type: String,
      required: true,
    },
    shortName: {
      type: String,
      required: true,
    },
    detailsName: {
      type: String,
      required: true,
    },
    departmentBanglaShortName: {
      type: String,
      required: true,
    },
    LTMLicenseNameCode: {
      type: String,
      required: true,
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
  }
);

const Department = mongoose.model("Department", DepartmentSchema);
module.exports = Department;

