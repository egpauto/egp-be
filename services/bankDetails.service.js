const BankDetails = require("../models/BankDetails");

exports.createBankDetailsIntoDB = async (data) => {
  const isExist = await BankDetails.findOne({ user: data.user });

  if (isExist) {
    // If exists, throw an error
    throw new Error("You have already created an account.");
  } 
  const result = await BankDetails.create(data);
  return result;
};

exports.getSingleBankDetailsFromDB = async (user) => {
  const result = await BankDetails.findOne({ user });
  return result;
};
