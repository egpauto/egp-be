const {
  createTutorialCategoryIntoDB,
  getAllTutorialCategoryFromDB,
  getSingleTutorialCategoryFromDB,
  updateSingleTutorialCategoryInDB,
  deleteTutorialCategoryFromDB,
} = require("../services/tutorialCategory.service");

exports.createTutorialCategory = async (req, res) => {
  try {
    const result = await createTutorialCategoryIntoDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllTutorialCategory = async (req, res) => {
  try {
    const { searchTerm } = req.query;
    const result = await getAllTutorialCategoryFromDB(searchTerm);
    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSingleTutorialCategory = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await getSingleTutorialCategoryFromDB(id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateSingleTutorialCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const result = await updateSingleTutorialCategoryInDB(id, data);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteTutorialCategory = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await deleteTutorialCategoryFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
