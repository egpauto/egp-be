const axios = require("axios");
const dotenv = require("dotenv");
dotenv.config();

/**
 * Send password reset email using Resend API (HTTP-based, no SMTP ports needed)
 * Free tier: 100 emails/day, 3,000 emails/month
 * Sign up at: https://resend.com
 */

exports.sendPasswordResetEmail = async (email, resetToken) => {
    try {
        const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
        const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;

        // Check if Resend API key is configured
        const resendApiKey = process.env.RESEND_API_KEY;

        if (!resendApiKey) {
            console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            console.error("❌ RESEND_API_KEY not configured in .env");
            console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            console.error("To enable email sending:");
            console.error("1. Sign up at https://resend.com (FREE)");
            console.error("2. Get your API key from dashboard");
            console.error("3. Add to .env: RESEND_API_KEY=re_xxxxx");
            console.error("4. Add to .env: RESEND_FROM_EMAIL=onboarding@resend.dev");
            console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            throw new Error("RESEND_API_KEY not configured");
        }

        const fromEmail = process.env.RESEND_FROM_EMAIL || "EGP Tender Automation <support@etenderbd.com>";

        // Send email via Resend HTTP API
        const response = await axios.post(
            "https://api.resend.com/emails",
            {
                from: fromEmail,
                to: email,
                subject: "Password Reset Request - EGP Tender Automation",
                html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
              }
              .container {
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f4f4f4;
              }
              .content {
                background-color: white;
                padding: 30px;
                border-radius: 5px;
              }
              .button {
                display: inline-block;
                padding: 12px 30px;
                background-color: #007bff !important;
                color: white !important;
                text-decoration: none;
                border-radius: 5px;
                margin: 20px 0;
              }
              .footer {
                margin-top: 20px;
                font-size: 12px;
                color: #666;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="content">
                <h2>Password Reset Request</h2>
                <p>Hi,</p>
                <p>You requested to reset your password for <strong>EGP Tender Automation</strong>.</p>
                <p>Click the button below to reset your password:</p>
                <a href="${resetUrl}" class="button" style="display: inline-block; padding: 12px 30px; background-color: #007bff; color: #ffffff; text-decoration: none; border-radius: 5px; margin: 20px 0;">Reset Password</a>
                <p>Or copy and paste this link in your browser:</p>
                <p style="word-break: break-all; color: #007bff;">${resetUrl}</p>
                <p><strong>This link will expire in 1 hour.</strong></p>
                <p>If you didn't request this password reset, please ignore this email. Your password will remain unchanged.</p>
                <div class="footer">
                  <p>Thanks,<br>EGP Tender Automation Team</p>
                  <p>This is an automated email. Please do not reply.</p>
                </div>
              </div>
            </div>
          </body>
          </html>
        `,
            },
            {
                headers: {
                    Authorization: `Bearer ${resendApiKey}`,
                    "Content-Type": "application/json",
                },
            }
        );

        console.log("✅ Password reset email sent via Resend:", response.data.id);
        return { success: true, messageId: response.data.id };
    } catch (error) {
        console.error("❌ Error sending password reset email via Resend:", error.message);

        if (error.response) {
            console.error("Resend API Error:", error.response.data);
        }

        throw new Error("Failed to send password reset email");
    }
};
