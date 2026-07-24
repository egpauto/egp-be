const nodemailer = require("nodemailer");

const SMTP_HOST = process.env.SMTP_HOST || "smtp.zoho.com";
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_SECURE = String(process.env.SMTP_SECURE || "true").toLowerCase() === "true";

const ZOHO_EMAIL = process.env.ZOHO_EMAIL;
const ZOHO_APP_PASSWORD = process.env.ZOHO_APP_PASSWORD;
const CONTACT_RECEIVER_EMAIL = process.env.CONTACT_RECEIVER_EMAIL || ZOHO_EMAIL;

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");

const normalizeContactData = (formData = {}) => ({
  name: String(formData.name || "").trim(),
  email: String(formData.email || "").trim(),
  phone: String(formData.phone || "").trim(),
  topic: String(formData.topic || "").trim(),
  message: String(formData.message || "").trim(),
});

let transporter;

const getTransporter = () => {
  if (transporter) {
    return transporter;
  }

  if (!ZOHO_EMAIL || !ZOHO_APP_PASSWORD) {
    throw new Error("ZOHO_EMAIL and ZOHO_APP_PASSWORD must be configured");
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    auth: {
      user: ZOHO_EMAIL,
      pass: ZOHO_APP_PASSWORD,
    },
  });

  return transporter;
};

const generateEmailHTML = (formData) => {
  const { name, email, phone, topic, message } = normalizeContactData(formData);

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Contact Form Submission</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4874c7; color: #fff; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border: 1px solid #ddd; border-top: none; }
        .field { margin-bottom: 20px; }
        .label { font-weight: 700; color: #4874c7; margin-bottom: 5px; }
        .value { background: #fff; padding: 10px; border-radius: 4px; border: 1px solid #ddd; }
        .footer { background: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 8px 8px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>New Contact Form Submission</h2>
          <p>eTender BD - Support Request</p>
        </div>
        <div class="content">
          <div class="field">
            <div class="label">Name:</div>
            <div class="value">${escapeHtml(name)}</div>
          </div>
          <div class="field">
            <div class="label">Email:</div>
            <div class="value">${escapeHtml(email)}</div>
          </div>
          <div class="field">
            <div class="label">Phone:</div>
            <div class="value">${escapeHtml(phone)}</div>
          </div>
          <div class="field">
            <div class="label">Topic:</div>
            <div class="value">${escapeHtml(topic || "General Inquiry")}</div>
          </div>
          <div class="field">
            <div class="label">Message:</div>
            <div class="value" style="white-space: pre-wrap;">${escapeHtml(message)}</div>
          </div>
        </div>
        <div class="footer">
          <p>Sent on: ${new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" })}</p>
          <p>From eTender BD Contact Form</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const generateEmailText = (formData) => {
  const { name, email, phone, topic, message } = normalizeContactData(formData);

  return `
NEW CONTACT FORM SUBMISSION
===========================

Name: ${name}
Email: ${email}
Phone: ${phone}
Topic: ${topic || "General Inquiry"}

Message:
${message}

---
Sent on: ${new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" })}
From eTender BD Contact Form
  `;
};

exports.sendContactEmail = async (formData) => {
  const { name, email, topic } = normalizeContactData(formData);

  if (!CONTACT_RECEIVER_EMAIL) {
    throw new Error("CONTACT_RECEIVER_EMAIL or ZOHO_EMAIL must be configured");
  }

  const mailOptions = {
    from: `"${name}" <${ZOHO_EMAIL}>`,
    to: CONTACT_RECEIVER_EMAIL,
    replyTo: email,
    subject: `New Contact: ${topic || "General Inquiry"} - ${name}`,
    html: generateEmailHTML(formData),
    text: generateEmailText(formData),
  };

  const emailTransporter = getTransporter();
  const result = await emailTransporter.sendMail(mailOptions);

  return {
    success: true,
    messageId: result.messageId,
  };
};
