import { Router } from "express";
import { db, usersTable, otpsTable } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";
import { SendOtpBody, VerifyOtpBody } from "@workspace/api-zod";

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

  await db.insert(otpsTable).values({ identifier, otp, expiresAt });

  req.log.info({ identifier, otp }, "OTP generated (dev mode - logged)");

  return res.json({ message: "OTP sent successfully" });
});

router.post("/auth/verify-otp", async (req, res) => {
  const parsed = VerifyOtpBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }

  const { identifier, otp } = parsed.data;

  const otpRecord = await db
    .select()
    .from(otpsTable)
    .where(
      and(
        eq(otpsTable.identifier, identifier),
        eq(otpsTable.otp, otp),
        eq(otpsTable.used, false),
        gt(otpsTable.expiresAt, new Date()),
      ),
    )
    .orderBy(otpsTable.createdAt)
    .limit(1);

  if (otpRecord.length === 0) {
    return res.status(400).json({ error: "Invalid or expired OTP" });
  }

  await db
    .update(otpsTable)
    .set({ used: true })
    .where(eq(otpsTable.id, otpRecord[0].id));

  let user = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.identifier, identifier))
    .limit(1);

  if (user.length === 0) {
    const newUser = await db
      .insert(usersTable)
      .values({ identifier })
      .returning();
    user = newUser;
  }

  const sessionReq = req as typeof req & { session: { userId?: number } };
  sessionReq.session.userId = user[0].id;

  return res.json({
    user: { id: user[0].id, identifier: user[0].identifier },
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
  const sessionReq = req as typeof req & { session: { userId?: number } };
  const userId = sessionReq.session?.userId;

  if (!userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const user = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, userId))
    .limit(1);

  if (user.length === 0) {
    return res.status(401).json({ error: "User not found" });
  }

  return res.json({ id: user[0].id, identifier: user[0].identifier });
});

export default router;
