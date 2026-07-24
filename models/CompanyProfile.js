const mongoose = require("mongoose");

const CompanyProfileSchema = mongoose.Schema(
    {
        egpEmail: {
            type: String,
            required: true,
        },
        registrationApprovalDate: {
            type: String,
        },
        companyUniqueId: {
            type: String,
        },
        companyName: {
            type: String,
        },
        companyNameBangla: {
            type: String,
        },
        legalStatus: {
            type: String,
        },
        tradeLicenseNumber: {
            type: String,
        },
        taxIdentificationNumber: {
            type: String,
        },
        vatRegistrationNumber: {
            type: String,
        },
        stateOrDistrict: {
            type: String,
        },
        cityOrTown: {
            type: String,
        },
        thanaOrUpazila: {
            type: String,
        },
        phoneNo: {
            type: String,
        },
        corporateAddress: {
            type: String,
        },
        orderNo:{
            type:Number
        }
    },
    {
        timestamps: true,
    }
);

const CompanyProfile = mongoose.model("CompanyProfile", CompanyProfileSchema);
module.exports = CompanyProfile;
