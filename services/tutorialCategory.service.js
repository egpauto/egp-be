const TutorialCategory = require("../models/TutorialCategory");

exports.createTutorialCategoryIntoDB = async (data) => {
  try {
    if (data.subCategories) {
      const uniqueTds = [
        ...new Set(
          data.subCategories
            .split(",")
            .map((word) => word.trim())
            .filter(Boolean)
        ),
      ];
      data.subCategories = uniqueTds.join(", ");
    }
    const result = await TutorialCategory.create(data);
    return result;
  } catch (err) {
    throw err;
  }
};

exports.getAllTutorialCategoryFromDB = async (searchTerm) => {
  let query = {};
  if (searchTerm && searchTerm !== "undefined") {
    query = {
      $or: [
        { category: { $regex: searchTerm, $options: "i" } },
        { subCategory: { $regex: searchTerm, $options: "i" } },
      ],
    };
  }
  const result = await TutorialCategory.find(query);
  return result;
};

exports.updateSingleTutorialCategoryInDB = async (id, data) => {
  if (data.subCategories) {
    const uniqueTds = [
      ...new Set(
        data.subCategories
          .split(",")
          .map((word) => word.trim())
          .filter(Boolean)
      ),
    ];
    data.subCategories = uniqueTds.join(", ");
  }
  console.log(data.subCategories)

  const result = await TutorialCategory.findByIdAndUpdate(id, data, {
    new: true,
  });
  return result;
};

exports.getSingleTutorialCategoryFromDB = async (id) => {
  const result = await TutorialCategory.findById(id);
  return result;
};

exports.deleteTutorialCategoryFromDB = async (id) => {
  const result = await TutorialCategory.findByIdAndDelete(id);
  return result;
};
