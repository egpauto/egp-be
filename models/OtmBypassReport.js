const mongoose = require("mongoose");

const OtmBypassReportSchema = new mongoose.Schema(
  {
    // General Info
    sl: { type: Number, unique: true },
    invoice_no: { type: String },
    job_no: { type: String },
    re_login: { type: String },
    tender_id: { type: String },
    egp_email: { type: String },
    company_name: { type: String },
    password: { type: String },
    bank_name: { type: String },
    liquid_asset: { type: String },
    active_date1: { type: String },
    active_date2: { type: String },
    company_address: { type: String },
    author: { type: String },
    nid: { type: String },
    trade_license: { type: String },
    tin: { type: String },
    vat: { type: String },
    ltm_license: { type: String },
    other1_map: { type: String },
    slno_line_credit: { type: String },
    other2_map: { type: String },
    whatsapp: { type: String },
    tin_return: { type: String },
    vat_return: { type: String },
    manpower: { type: String },
    equipment: { type: String },
    audit_report: { type: String },

    // Work Type
    structural_steel_works: { type: String },
    pavement_asphalt_works: { type: String },

    // Experience (General & Specific)
    general_exp_year: { type: String },
    specific_contract_no: { type: String },
    specific_contract_name: { type: String },
    specific_contract_role: { type: String },
    specific_award_date: { type: String },
    specific_completion_date: { type: String },
    specific_contract_value: { type: String },
    specific_entity_details: { type: String },
    specific_description: { type: String },

    // Financial Info (Year-wise)
    year01_period: { type: String },
    year01_amount_currency: { type: String },
    year01_amount_bdt: { type: String },
    year02_period: { type: String },
    year02_amount_currency: { type: String },
    year02_amount_bdt: { type: String },
    year03_period: { type: String },
    year03_amount_currency: { type: String },
    year03_amount_bdt: { type: String },
    year04_period: { type: String },
    year04_amount_currency: { type: String },
    year04_amount_bdt: { type: String },
    year05_period: { type: String },
    year05_amount_currency: { type: String },
    year05_amount_bdt: { type: String },

    // LOC (Line of Credit)
    loc_no: { type: String },
    loc_source: { type: String },
    loc_amount: { type: String },

    // Others
    contact_details: { type: String },
    qualifications_experience: { type: String },
    tender_capacity_period: { type: String },
    tender_capacity_max_value: { type: String },
    tender_capacity_remaining_value: { type: String },

    // Tracking Info
    user_email: { type: String },
    status: {
      type: String,
      enum: ["pending", "waiting", "processing", "fulfilled", "canceled"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

const OtmBypassReport = mongoose.model("OtmBypassReport", OtmBypassReportSchema);

module.exports = OtmBypassReport;
