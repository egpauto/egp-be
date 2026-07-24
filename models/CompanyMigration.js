const mongoose = require("mongoose");

const CompanyMigrationSchema = mongoose.Schema(
  {
    egpEmail: {
      type: String,
      required: true,
    },
    egpLoginKey: {
      type: String,
      required: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    // companyTradeLicense: {
    //   type: String,
    //   required: true,
    //   default:"no"
    // },
    // companyTinCertificate: {
    //   type: String,
    //   required: true,
    //   default:"no"
    // },
    // ltmLicenseCount: {
    //   type: Number,
    //   required: true,
    // },
    // ltmTenderLicenseShortName: {
    //   type: [String],
    //   required: true,
    // },
    // othersFile: {
    //   type: [String],
    //   default: [],
    // },
    // companyTradeLicenseDocument: {
    //   type: [String],
    //   required: true,
    // },
    // tinCertificateDocument: {
    //   type: [String],
    //   required: true,
    // },
    user: {
      type: String,
      required: true,
    },
    isUpToDate: {
      type: Boolean,
      default: false,
    },
    // Additional fields for company details
    bankName: {
      type: String,
    },
    bankAddress: {
      type: String,
    },
    folderFile: {
      type: String,
    },
    autho: {
      type: String,
    },
    nid: {
      type: String,
    },
    trade: {
      type: String,
    },
    tin: {
      type: String,
    },
    tinReturnCertificate: {
      type: String,
    },
    vat: {
      type: String,
    },
    vatReturnCertificate: {
      type: String,
    },
    other1: {
      type: String,
    },
    other2: {
      type: String,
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
    // Company address
    companyAddress: {
      type: String,
      required: false
    },
    // Audit report file name
    updateAuditReportFileName: {
      type: String,
      required: false
    },
    // LTM District - Single district selection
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

const CompanyMigration = mongoose.model(
  "CompanyMigration",
  CompanyMigrationSchema
);
module.exports = CompanyMigration;

