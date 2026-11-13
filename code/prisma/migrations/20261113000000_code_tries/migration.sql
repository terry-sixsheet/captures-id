-- Sign-in codes: count wrong tries; a code is dead after 5 (13 Nov 2026).
ALTER TABLE "OtpCode" ADD COLUMN "tries" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "StaffCode" ADD COLUMN "tries" INTEGER NOT NULL DEFAULT 0;
CREATE INDEX "OtpCode_phone_createdAt_idx" ON "OtpCode"("phone", "createdAt");
CREATE INDEX "StaffCode_email_createdAt_idx" ON "StaffCode"("email", "createdAt");
