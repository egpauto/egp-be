const Department = require("../models/Department");
const Tender = require("../models/Tender");


exports.createDepartmentIntoDB = async (data) => {
  const result = await Department.create(data);
  return result;
};

exports.getAllDepartmentFromDB = async (searchTerm) => {
  let query = {};
//   if (searchTerm && searchTerm !== "undefined") {
//     query = {
//       $or: [
//         { name: { $regex: searchTerm, $options: "i" } },
//         { price: { $regex: searchTerm, $options: "i" } },
//       ],
//     };
//   }
  const result = await Department.find(query);
  return result;
};

// get all tender department
exports.getAllUniquerOrganizationFromDB = async () => {
  try {
  const allOrganizations = await Tender.distinct("organization");
  const existingOrganizations = await Department.distinct("organization");
  const filteredOrganizations = allOrganizations.filter(
    (org) => !existingOrganizations.includes(org)
  );

  return filteredOrganizations;
  } catch (error) {
    throw new Error("Something Went Wrong");
  }
};

exports.updateSingleDepartmentInDB = async (id, data) => {
  const result = await Department.findByIdAndUpdate(id, data, {
    new: true,
  });
  return result;
};

exports.getSingleDepartmentFromDB = async (id) => {
  const result = await Department.findById(id);
  return result;
};

exports.deleteDepartmentFromDB = async (id) => {
  const result = await Department.findByIdAndDelete(id);
  return result;
};
