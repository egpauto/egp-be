const { createPaymentIntoDB } = require("../services/payment.service");

exports.createPayment = async (req, res) => {
  try {
    const result = await createPaymentIntoDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};