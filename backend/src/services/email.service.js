require("dotenv").config();
const nodemailer = require("nodemailer");
const logger = require("../utils/logger.js");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.sendRiskAlert = async (modelName, riskData) => {
  try {
    const breachList = riskData.breaches.map(b => `<li><b>${b.metric}:</b> ${b.msg}</li>`).join("");

    const mailOptions = {
      from: `"AIGAAS Governance Engine" <${process.env.EMAIL_USER}>`,
      to: process.env.ADMIN_EMAIL, // Jise alert bhejna hai
      subject: `🚨 CRITICAL: SLA Breach for Model [${modelName}]`,
      html: `
        <div style="font-family: Arial, sans-serif; border: 2px solid #ff4d4d; padding: 20px;">
          <h2 style="color: #d9534f;">⚠️ AI Model Risk Alert</h2>
          <p>The monitoring engine has detected a <b>${riskData.riskLevel}</b> risk for the model: <b>${modelName}</b></p>
          <hr/>
          <p><b>Risk Score:</b> ${riskData.riskScore}/100</p>
          <p><b>Detected Breaches:</b></p>
          <ul>${breachList}</ul>
          <br/>
          <p><i>Please login to AIGAAS Dashboard to take corrective action.</i></p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    logger.info(`Alert Email Sent: ${info.messageId}`);
  } catch (error) {
    logger.error("Email Service Error: " + error.message);
  }
};