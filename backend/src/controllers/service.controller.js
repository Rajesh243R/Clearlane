import createTransporter from "../config/mailConfig.js";

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);

export const requestPoliceService = async (req, res) => {
  try {
    const serviceType = req.body?.serviceType ?? req.body?.location;
    const description = req.body?.description ?? req.body?.message;

    if (
      typeof serviceType !== "string" ||
      !serviceType.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        message: "Service type and description are required",
      });
    }

    const transporter = createTransporter(); // CREATE AT RUNTIME

    await transporter.sendMail({
      from: `"SmartEye Alert" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: "🚓 SmartEye Service Request",
      html: `
        <h2>🚨Service Requested</h2>
        <p><b>📍 Service:</b> ${escapeHtml(serviceType.trim())}</p>
        <p><b>📝 Message:</b> ${escapeHtml(description.trim())}</p>
        <p><b>⏰ Time:</b> ${new Date().toLocaleString()}</p>
      `,
    });

    res.status(200).json({ message: "Police notified successfully" });
  } catch (err) {
    console.error("EMAIL ERROR ❌", err);
    res.status(500).json({ message: err.message || "Failed to send mail" });
  }
};
