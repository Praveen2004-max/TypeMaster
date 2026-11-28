
import nodemailer from "nodemailer";

const sendEmail = async ({ to, subject, html, text }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Email credentials are not configured.");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"TypeMaster" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
    text,
  };

  const result = await transporter.sendMail(mailOptions);

  console.log("Email sent successfully:", result.messageId);

  return result;
};

export default sendEmail;
