const AccountHolderDetails = require("../models/AccountHolderDetails");

exports.createAccountHolderDetailsIntoDB = async (data) => {
  const existingAccount = await AccountHolderDetails.findOne({
    user: data.user,
    egpMail: data.egpMail,
  });

  if (existingAccount) {
    throw new Error("You already have this EGP email.");
  }

  const result = await AccountHolderDetails.create(data);
  return result;
};

exports.getSingleAccountHolderDetailsFromDB = async (egpMail) => {
  const result = await AccountHolderDetails.findOne({ egpMail });
  return result;
};

exports.getAccountHolderEgpMailFromDB = async (user) => {
  const result = await AccountHolderDetails.find({ user });
  return result;
};

exports.getSingleAccountHolderDetailsByIdFromDB = async (id) => {
  const result = await AccountHolderDetails.findById(id);
  return result;
};

exports.updateSingleAccountHolderInDB = async (id, data) => {
  const result = await AccountHolderDetails.findByIdAndUpdate(id, data, {
    new: true,
  });
  return result;
};

exports.deleteAccountHolderFromDB = async (id) => {
  const result = await AccountHolderDetails.findByIdAndDelete(id);
  return result;
};
