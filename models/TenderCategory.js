const mongoose = require("mongoose");

const TenderCategorySchema = mongoose.Schema(
    {
        sub_cat_id: {
            type: Number,
        },
        sub_cat_name: {
            type: String,
        },
        cat_id: {
            type: Number,
        },
        cat_name: {
            type: String,
        },

    },

    {
        timestamps: true,
    }
);

const TenderCategory = mongoose.model(
    "TenderCategory",
    TenderCategorySchema,

);
module.exports = TenderCategory;
