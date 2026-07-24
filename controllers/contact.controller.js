const { sendContactEmail } = require("../services/contact.service");

exports.submitContactForm = async (req, res) => {
  try {
    const result = await sendContactEmail(req.body);

    return res.status(200).json({
      success: true,
      message: "Message sent successfully. We will contact you soon.",
      data: { messageId: result.messageId },
    });
  } catch (error) {
    console.error("Contact form error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to send message. Please try again later.",
    });
  }
};

exports.sendTestContactEmail = async (req, res) => {
  if (process.env.NODE_ENV === "production") {
    return res.status(404).json({
      success: false,
      message: "Not found",
    });
  }

  try {
    const result = await sendContactEmail({
      name: "Test User",
      email: "test@example.com",
      phone: "01926959331",
      topic: "Test Email",
      message: "This is a test email from the contact form endpoint.",
    });

    return res.status(200).json({
      success: true,
      message: "Test email sent",
      data: result,
    });
  } catch (error) {
    console.error("Test email error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to send test email",
    });
  }
};
