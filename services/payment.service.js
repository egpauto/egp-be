const mongoose = require("mongoose");
const Payment = require("../models/Payment");
const User = require("../models/User");

exports.createPaymentIntoDB = async (data) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const user = await User.findOne({ userId: data.transactionReference }).session(
      session
    );

    if (!user) {
      throw new Error("No user found with the provided transaction reference.");
    }

    const payment = await Payment.create([data], { session });

    user.wallet.balance += data.transactionAmount;
    await user.save({ session });

    await session.commitTransaction();
    session.endSession();

    return payment[0];
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};
