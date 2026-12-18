CREATE TYPE "AnnualPassPaymentStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED');

ALTER TABLE "users" ADD COLUMN "annual_access_until" TIMESTAMP(3);

CREATE TABLE "annual_pass_payments" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'NGN',
    "status" "AnnualPassPaymentStatus" NOT NULL DEFAULT 'PENDING',
    "paid_at" TIMESTAMP(3),
    "access_starts_at" TIMESTAMP(3),
    "access_ends_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "annual_pass_payments_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "annual_pass_payments_reference_key" ON "annual_pass_payments"("reference");
CREATE INDEX "annual_pass_payments_user_id_status_created_at_idx" ON "annual_pass_payments"("user_id", "status", "created_at");

ALTER TABLE "annual_pass_payments" ADD CONSTRAINT "annual_pass_payments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
