const mongoose = require("mongoose");

const AccountHolderDetailsSchema = mongoose.Schema(
  {
    bankAccName: {
      type: String,
      required: true,
    },
    bankAccNumber: {
      type: String,
      required: true,
    },
    accHolderName: {
      type: String,
      required: true,
    },
    accHolderAddress: {
      type: String,
    },
    egpMail: {
      type: String,
      required: true,
      match: [/\S+@\S+\.\S+/, 'Please enter a valid email address'],
    },
    user:{
      type:String,
      required:true
    }
  },
  {
    timestamps: true,
  }
);

const AccountHolderDetails = mongoose.model("AccountHolderDetails", AccountHolderDetailsSchema);
module.exports = AccountHolderDetails;




