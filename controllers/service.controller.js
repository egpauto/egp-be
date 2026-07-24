const {
  createServiceIntoDB,
  getAllServicesFromDB,
  getSingleServiceFromDB,
  updateSingleServiceInDB,
  deleteServiceFromDB,
} = require("../services/service.service");

exports.createService = async (req, res) => {
  try {
    const result = await createServiceIntoDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllService = async (req, res) => {
  try {
    const { searchTerm } = req.query;
    const result = await getAllServicesFromDB(searchTerm);
    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSingleService = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await getSingleServiceFromDB(id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateSingleService = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    console.log({ data, id });
    const result = await updateSingleServiceInDB(id, data);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await deleteServiceFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
