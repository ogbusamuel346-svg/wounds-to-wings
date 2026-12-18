ALTER TABLE "manual_payment_submissions" ALTER COLUMN "reference" DROP NOT NULL;

CREATE TABLE IF NOT EXISTS "flutterwave_incoming_transfers" (
    "id" TEXT NOT NULL,
    "transaction_id" TEXT NOT NULL,
    "transaction_reference" TEXT,
    "flutterwave_reference" TEXT,
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL,
    "status" VARCHAR(30) NOT NULL,
    "payment_type" VARCHAR(50),
    "customer_name" TEXT,
    "customer_email" TEXT,
    "customer_phone" TEXT,
    "sender_name" TEXT,
    "sender_bank" TEXT,
    "sender_account" TEXT,
    "received_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notification_sent_at" TIMESTAMP(3),
    "consumed_at" TIMESTAMP(3),

    CONSTRAINT "flutterwave_incoming_transfers_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "flutterwave_incoming_transfers_transaction_id_key" ON "flutterwave_incoming_transfers"("transaction_id");
CREATE INDEX IF NOT EXISTS "flutterwave_incoming_transfers_received_at_idx" ON "flutterwave_incoming_transfers"("received_at");
CREATE INDEX IF NOT EXISTS "flutterwave_incoming_transfers_currency_amount_received_at_idx" ON "flutterwave_incoming_transfers"("currency", "amount", "received_at");

ALTER TABLE "manual_payment_submissions" ADD COLUMN IF NOT EXISTS "incoming_transfer_id" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "manual_payment_submissions_incoming_transfer_id_key" ON "manual_payment_submissions"("incoming_transfer_id");
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'manual_payment_submissions_incoming_transfer_id_fkey') THEN
        ALTER TABLE "manual_payment_submissions" ADD CONSTRAINT "manual_payment_submissions_incoming_transfer_id_fkey" FOREIGN KEY ("incoming_transfer_id") REFERENCES "flutterwave_incoming_transfers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;
