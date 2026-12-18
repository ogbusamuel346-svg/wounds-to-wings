CREATE TYPE "ManualPaymentStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

CREATE TABLE "manual_payment_submissions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "status" "ManualPaymentStatus" NOT NULL DEFAULT 'PENDING',
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewed_at" TIMESTAMP(3),
    "reviewed_by_id" TEXT,
    "review_note" VARCHAR(500),

    CONSTRAINT "manual_payment_submissions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "manual_payment_submissions_reference_key" ON "manual_payment_submissions"("reference");
CREATE INDEX "manual_payment_submissions_user_id_submitted_at_idx" ON "manual_payment_submissions"("user_id", "submitted_at");
CREATE INDEX "manual_payment_submissions_status_submitted_at_idx" ON "manual_payment_submissions"("status", "submitted_at");

ALTER TABLE "manual_payment_submissions" ADD CONSTRAINT "manual_payment_submissions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "manual_payment_submissions" ADD CONSTRAINT "manual_payment_submissions_reviewed_by_id_fkey" FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
