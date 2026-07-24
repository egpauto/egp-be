const Joi = require("joi");

const validateUserRegistration = (req, res, next) => {
  const schema = Joi.object({
    userId: Joi.number().required().messages({
      "number.base": "User ID must be a number",
      "any.required": "User ID is required",
    }),
    name: Joi.string().max(100).required().messages({
      "string.max": "Name cannot exceed 100 characters",
      "any.required": "Name is required",
    }),
    email: Joi.string().email().required().messages({
      "string.email": "Invalid email format",
      "any.required": "Email is required",
    }),
    password: Joi.string().min(6).required().messages({
      "string.min": "Password must be at least 6 characters long",
      "any.required": "Password is required",
    }),
    phone: Joi.string().required().messages({
      "any.required": "Phone number is required",
    }),
    whatsApp: Joi.string().required().messages({
      "any.required": "WhatsApp number is required",
    }),
    district: Joi.string().required().messages({
      "any.required": "District is required",
    }),
    address: Joi.string().optional(),
    profile: Joi.string().uri().optional().messages({
      "string.uri": "Profile must be a valid URL",
    }),
    role: Joi.string()
      .valid("moderator", "admin", "user", "guest", "user_agent", "tti_agent")
      .optional(),
  });

  const { error, value } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors,
    });
  }

  req.body = value;
  next();
};

const validateLogin = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Invalid email format",
      "any.required": "Email is required",
    }),
    password: Joi.string().required().messages({
      "any.required": "Password is required",
    }),
  });

  const { error, value } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors,
    });
  }

  req.body = value;
  next();
};

// Google Login validation schema
const validateGoogleLogin = (req, res, next) => {
  const schema = Joi.object({
    idToken: Joi.string().allow("").optional(),
    tokenString: Joi.string().allow("").optional()
  }).or('idToken', 'tokenString')
  .messages({
    'object.missing': 'Either idToken or tokenString must be provided for Google Login'
  });

  const { error, value } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    const errorMessages = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errorMessages,
    });
  }

  req.body = value;
  next();
};

const validatePasswordChange = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Invalid email format",
      "any.required": "Email is required",
    }),
    oldPassword: Joi.string().required().messages({
      "any.required": "Current password is required",
    }),
    newPassword: Joi.string().min(6).required().messages({
      "string.min": "New password must be at least 6 characters long",
      "any.required": "New password is required",
    }),
  });

  const { error, value } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors,
    });
  }

  req.body = value;
  next();
};

const validateForgotPassword = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Invalid email format",
      "any.required": "Email is required",
    }),
  });

  const { error, value } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors,
    });
  }

  req.body = value;
  next();
};

const validateResetPassword = (req, res, next) => {
  const schema = Joi.object({
    newPassword: Joi.string().min(6).required().messages({
      "string.min": "Password must be at least 6 characters long",
      "any.required": "New password is required",
    }),
  });

  const { error, value } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors,
    });
  }

  req.body = value;
  next();
};

const validateRefreshToken = (req, res, next) => {
  const schema = Joi.object({
    refreshToken: Joi.string().required().messages({
      "any.required": "Refresh token is required",
    }),
  });

  const { error, value } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors,
    });
  }

  req.body = value;
  next();
};

const validateContactForm = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required().messages({
      "string.min": "Name is required (min 2 characters)",
      "string.max": "Name cannot exceed 100 characters",
      "any.required": "Name is required",
    }),
    email: Joi.string().trim().email().required().messages({
      "string.email": "Valid email is required",
      "any.required": "Email is required",
    }),
    phone: Joi.string()
      .trim()
      .pattern(/^(?:\+880|01)[3-9]\d{8,9}$/)
      .required()
      .messages({
        "string.pattern.base": "Valid Bangladeshi phone number is required",
        "any.required": "Phone number is required",
      }),
    topic: Joi.string().trim().max(120).allow("", null).optional(),
    message: Joi.string().trim().min(10).max(5000).required().messages({
      "string.min": "Message is required (min 10 characters)",
      "string.max": "Message cannot exceed 5000 characters",
      "any.required": "Message is required",
    }),
  });

  const payload = {
    ...req.body,
    phone: String(req.body?.phone || "").replace(/[\s-]/g, ""),
  };

  const { error, value } = schema.validate(payload, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  req.body = value;
  next();
};

const validateUserUpdate = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().optional(), // Used by admins to target a specific user
    name: Joi.string().max(100).optional(),
    phone: Joi.string().allow("", null).optional(),
    whatsApp: Joi.string().allow("", null).optional(),
    district: Joi.array().items(Joi.string()).optional(),
    address: Joi.string().allow("", null).optional(),
    profile: Joi.string().uri().allow("", null).optional(),
    categories: Joi.array().items(Joi.string()).optional(),
    departments: Joi.array().items(Joi.string()).optional(),
    role: Joi.string()
      .valid("moderator", "admin", "user", "guest", "user_agent", "tti_agent")
      .optional(),
  });

  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors,
    });
  }

  req.body = value;
  next();
};

const validateOtmBypassReport = (req, res, next) => {
  const schema = Joi.object({
    invoice_no: Joi.string().allow("", null).optional(),
    job_no: Joi.string().allow("", null).optional(),
    re_login: Joi.string().allow("", null).optional(),
    tender_id: Joi.string().allow("", null).optional(),
    egp_email: Joi.string().email().allow("", null).optional(),
    company_name: Joi.string().allow("", null).optional(),
    password: Joi.string().allow("", null).optional(),
    bank_name: Joi.string().allow("", null).optional(),
    liquid_asset: Joi.string().allow("", null).optional(),
    active_date1: Joi.string().allow("", null).optional(),
    active_date2: Joi.string().allow("", null).optional(),
    company_address: Joi.string().allow("", null).optional(),
    author: Joi.string().allow("", null).optional(),
    nid: Joi.string().allow("", null).optional(),
    trade_license: Joi.string().allow("", null).optional(),
    tin: Joi.string().allow("", null).optional(),
    vat: Joi.string().allow("", null).optional(),
    ltm_license: Joi.string().allow("", null).optional(),
    other1_map: Joi.string().allow("", null).optional(),
    slno_line_credit: Joi.string().allow("", null).optional(),
    other2_map: Joi.string().allow("", null).optional(),
    whatsapp: Joi.string().allow("", null).optional(),
    tin_return: Joi.string().allow("", null).optional(),
    vat_return: Joi.string().allow("", null).optional(),
    manpower: Joi.string().allow("", null).optional(),
    equipment: Joi.string().allow("", null).optional(),
    audit_report: Joi.string().allow("", null).optional(),

    structural_steel_works: Joi.string().allow("", null).optional(),
    pavement_asphalt_works: Joi.string().allow("", null).optional(),

    general_exp_year: Joi.string().allow("", null).optional(),
    specific_contract_no: Joi.string().allow("", null).optional(),
    specific_contract_name: Joi.string().allow("", null).optional(),
    specific_contract_role: Joi.string().allow("", null).optional(),
    specific_award_date: Joi.string().allow("", null).optional(),
    specific_completion_date: Joi.string().allow("", null).optional(),
    specific_contract_value: Joi.string().allow("", null).optional(),
    specific_entity_details: Joi.string().allow("", null).optional(),
    specific_description: Joi.string().allow("", null).optional(),

    year01_period: Joi.string().allow("", null).optional(),
    year01_amount_currency: Joi.string().allow("", null).optional(),
    year01_amount_bdt: Joi.string().allow("", null).optional(),
    year02_period: Joi.string().allow("", null).optional(),
    year02_amount_currency: Joi.string().allow("", null).optional(),
    year02_amount_bdt: Joi.string().allow("", null).optional(),
    year03_period: Joi.string().allow("", null).optional(),
    year03_amount_currency: Joi.string().allow("", null).optional(),
    year03_amount_bdt: Joi.string().allow("", null).optional(),
    year04_period: Joi.string().allow("", null).optional(),
    year04_amount_currency: Joi.string().allow("", null).optional(),
    year04_amount_bdt: Joi.string().allow("", null).optional(),
    year05_period: Joi.string().allow("", null).optional(),
    year05_amount_currency: Joi.string().allow("", null).optional(),
    year05_amount_bdt: Joi.string().allow("", null).optional(),

    loc_no: Joi.string().allow("", null).optional(),
    loc_source: Joi.string().allow("", null).optional(),
    loc_amount: Joi.string().allow("", null).optional(),

    contact_details: Joi.string().allow("", null).optional(),
    qualifications_experience: Joi.string().allow("", null).optional(),
    tender_capacity_period: Joi.string().allow("", null).optional(),
    tender_capacity_max_value: Joi.string().allow("", null).optional(),
    tender_capacity_remaining_value: Joi.string().allow("", null).optional(),
    
    // Tracking fields
    user_email: Joi.string().email().allow("", null).optional(),
    sl: Joi.number().allow("", null).optional(),
    status: Joi.string().valid("pending", "waiting", "processing", "fulfilled", "canceled").optional(),
  });

  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors,
    });
  }

  req.body = value;
  next();
};

const validateActivityBatch = (req, res, next) => {
  const schema = Joi.object({
    events: Joi.array()
      .items(
        Joi.object({
          type: Joi.string().valid("page_view", "service_use").required(),
          path: Joi.string().max(255).optional(),
          pageName: Joi.string().max(120).optional(),
          service: Joi.string().max(120).optional(),
          meta: Joi.object().unknown(true).optional(),
        })
      )
      .min(1)
      .max(100)
      .required()
      .messages({
        "array.min": "At least one activity event is required",
        "array.max": "Cannot log more than 100 events at once",
        "any.required": "events array is required",
      }),
  });

  const { error, value } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors,
    });
  }

  req.body = value;
  next();
};

module.exports = {
  validateUserRegistration,
  validateLogin,
  validatePasswordChange,
  validateForgotPassword,
  validateResetPassword,
  validateRefreshToken,
  validateContactForm,
  validateUserUpdate,
  validateGoogleLogin,
  validateOtmBypassReport,
  validateActivityBatch,
};
