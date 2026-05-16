import { Router } from "express";
import { User } from "../models/User";
import { Otp } from "../models/Otp";
import { SendOtpBody, VerifyOtpBody } from "@workspace/api-zod";
import { sendOtpEmail } from "../lib/email";

const router = Router();

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

router.post("/auth/send-otp", async (req, res) => {
  const parsed = SendOtpBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }

  const { identifier } = parsed.data;
  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await Otp.create({ identifier, otp, expiresAt });

  const emailSent = await sendOtpEmail(identifier, otp);
  if (!emailSent) {
    req.log.info({ identifier, otp }, "OTP (email not configured — dev fallback)");
  }

  return res.json({ message: "OTP sent successfully" });
});

router.post("/auth/verify-otp", async (req, res) => {
  const parsed = VerifyOtpBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }

  const { identifier, otp } = parsed.data;

  const otpRecord = await Otp.findOne({
    identifier,
    otp,
    used: false,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: 1 });

  if (!otpRecord) {
    return res.status(400).json({ error: "Invalid or expired OTP" });
  }

  otpRecord.used = true;
  await otpRecord.save();

  let user = await User.findOne({ identifier });
  if (!user) {
    user = await User.create({ identifier });
  }

  const sessionReq = req as typeof req & { session: { userId?: string } };
  sessionReq.session.userId = String(user._id);

  return res.json({
    user: { id: String(user._id), identifier: user.identifier },
    message: "Login successful",
  });
});

router.post("/auth/logout", async (req, res) => {
  const sessionReq = req as typeof req & {
    session: { destroy: (cb: (err: unknown) => void) => void };
  };
  sessionReq.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: "Logout failed" });
    }
    return res.json({ message: "Logged out successfully" });
  });
});

router.get("/auth/me", async (req, res) => {
  const sessionReq = req as typeof req & { session: { userId?: string } };
  const userId = sessionReq.session?.userId;

  if (!userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const user = await User.findById(userId);
  if (!user) {
    return res.status(401).json({ error: "User not found" });
  }

  return res.json({ id: String(user._id), identifier: user.identifier });
});

export default router;
