const { createDepartmentIntoDB, getAllDepartmentFromDB, getSingleDepartmentFromDB, updateSingleDepartmentInDB, deleteDepartmentFromDB, getAllUniquerOrganizationFromDB } = require("../services/department.service");


exports.createDepartment = async (req, res) => {
  try {
    const result = await createDepartmentIntoDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllDepartment = async (req, res) => {
  try {
    const { searchTerm } = req.query;
    const result = await getAllDepartmentFromDB(searchTerm);
    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};


exports.getAllUniqueOrganization = async (req, res) => {
  try {
    const result = await getAllUniquerOrganizationFromDB();
    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSingleDepartment = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await getSingleDepartmentFromDB(id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateSingleDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const result = await updateSingleDepartmentInDB(id, data);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteDepartment = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await deleteDepartmentFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
