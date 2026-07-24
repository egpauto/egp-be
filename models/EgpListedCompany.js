const mongoose = require("mongoose");

const EgpListedCompanySchema = mongoose.Schema(
  {
    userMail: {
      type: String,
      required: true,
    },
    egpEmail: {
      type: String,
      required: true,
      unique: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    companyAddress: {
      type: String,
      required: false,
    },
    password: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
    },
    remarks: {
      type: String,
      required: true,
    },
    bankName: {
      type: String,
      required: true,
    },
    bankAddress: {
      type: String,
      required: false,
    },
    folderFile: {
      type: String,
      required: false,
    },
    autho: {
      type: String,
      required: true,
    },
    nid: {
      type: String,
      required: true,
    },
    trade: {
      type: String,
      required: true,
    },
    tin: {
      type: String,
      required: true,
    },
    tinReturnCertificate: {
      type: String,
      required: false,
    },
    vat: {
      type: String,
      required: true,
    },
    vatReturnCertificate: {
      type: String,
      required: false,
    },
    equipment: {
      type: String,
      required: true,
    },
    manpower: {
      type: String,
      required: true,
    },
    // Years of General Experience
    yearsOfGeneralExperience: {
      type: Number,
      required: false,
      min: [0, "Years of experience cannot be negative"],
    },
    // Dynamic department licenses
    departmentLicenses: {
      type: Map,
      of: String,
      default: {}
    },
    // Dynamic experience certificates
    experienceCertificates: {
      type: Map,
      of: String,
      default: {}
    },
    companyUniqueEGP_ID: String,
    // Audit report file name
    updateAuditReportFileName: {
      type: String,
      required: false
    },
    // LTM District - Single district selection (64 districts of Bangladesh)
    ltmDistrict: {
      type: String,
      required: false
    },
    // Proprietor/Owner name
    proprietorName: {
      type: String,
      required: false
    },
    // Bank details array - supports multiple bank accounts
    bankDetails: [
      {
        bankAccountName: {
          type: String,
          required: false
        },
        bankAccountNumber: {
          type: String,
          required: false
        },
        holderName: {
          type: String,
          required: false
        }
      }
    ]
  },
  {
    timestamps: true,
  }
);

// Performance optimization: Explicit index for egpEmail (already unique, but index helps query performance)
// EGP Email is already indexed via unique: true in the schema definition
EgpListedCompanySchema.index({ companyUniqueEGP_ID: 1 }); // Index for companyUniqueEGP_ID lookups

const EgpListedCompany = mongoose.model(
  "EgpListedCompany",
  EgpListedCompanySchema
);
module.exports = EgpListedCompany;
