const PromoCode = require("../models/PromoCode");


exports.createPromoCodeIntoDB = async (data) => {
  const result = await PromoCode.create(data);
  return result;
};

exports.getAllPromoCodesFromDB = async (searchTerm) => {
  let query = {};
  if (searchTerm && searchTerm !== "undefined") {
    query = {
      $or: [
        { name: { $regex: searchTerm, $options: "i" } },
      ],
    };
  }
  const result = await PromoCode.find(query);
  return result;
};

exports.updatePromoCodeInDB = async (id, data) => {
  const result = await PromoCode.findByIdAndUpdate(id, data, {
    new: true,
  });
  return result;
};

exports.getSinglePromoCodeFromDB = async (id) => {
  const result = await PromoCode.findById(id);
  return result;
};

exports.getSinglePromoCodeByCodeFromDB = async (code) => {

  const result = await PromoCode.findOne({code, isValidate: true});
  return result;
};

exports.deletePromoCodeFromDB = async (id) => {
  const result = await PromoCode.findByIdAndDelete(id);
  return result;
};


