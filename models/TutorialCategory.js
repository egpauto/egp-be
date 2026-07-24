const mongoose = require("mongoose");

const TutorialCategorySchema = mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
    },
    subCategories: {
      type: String,
    },
  },

  {
    timestamps: true,
  }
);

const TutorialCategory = mongoose.model("TutorialCategory", TutorialCategorySchema);
module.exports = TutorialCategory;
