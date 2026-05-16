import nodemailer from "nodemailer";
import { logger } from "./logger";

function createTransport() {
  const service = process.env["EMAIL_SERVICE"] ?? "gmail";
  const user = process.env["EMAIL_USER"];
  const pass = process.env["EMAIL_PASS"];
  const host = process.env["EMAIL_HOST"];
  const port = process.env["EMAIL_PORT"];

  if (!user || !pass) {
    return null;
  }

  if (host) {
    return nodemailer.createTransport({
      host,
      port: port ? parseInt(port) : 587,
      secure: port === "465",
      auth: { user, pass },
    });
  }

  return nodemailer.createTransport({
    service,
    auth: { user, pass },
  });
}

export async function sendOtpEmail(to: string, otp: string): Promise<boolean> {
  const from = process.env["EMAIL_FROM"] ?? process.env["EMAIL_USER"];
  const transport = createTransport();

  if (!transport || !from) {
    logger.warn({ to, otp }, "Email not configured — OTP logged to console (dev mode)");
    return false;
  }

  try {
    await transport.sendMail({
      from: `"Productr" <${from}>`,
      to,
      subject: "Your Productr OTP Code",
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #f9f9f9; border-radius: 12px;">
          <h1 style="color: #1a237e; font-size: 28px; margin-bottom: 8px;">Productr 🧡</h1>
          <p style="color: #444; font-size: 16px; margin-bottom: 24px;">Here is your one-time login code:</p>
          <div style="background: #1a237e; color: white; font-size: 36px; font-weight: bold; letter-spacing: 12px; text-align: center; padding: 20px 32px; border-radius: 8px; margin-bottom: 24px;">
            ${otp}
          </div>
          <p style="color: #888; font-size: 14px;">This code expires in <strong>5 minutes</strong>. Do not share it with anyone.</p>
          <p style="color: #ccc; font-size: 12px; margin-top: 32px;">If you didn't request this, you can safely ignore this email.</p>
        </div>
      `,
    });
    logger.info({ to }, "OTP email sent");
    return true;
  } catch (err) {
    logger.error({ err, to }, "Failed to send OTP email — falling back to console log");
    return false;
  }
}
