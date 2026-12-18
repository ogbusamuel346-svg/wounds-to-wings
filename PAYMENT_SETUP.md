# Paystack annual practice pass

SamEduHub sells a one-time ₦700 annual practice pass. A successful payment grants 365 days of full practice access. The pass does not auto-renew; a user can pay again to extend access by another year.

## Paystack configuration

1. In Paystack, use test mode first and copy the **Secret Key**. Do not put it in browser code or commit it.
2. In Paystack Dashboard under **Developers → API configuration → Webhook signing secret**, create a test signing secret (it starts with `whsec_`). Test and live mode use separate signing secrets.
3. Add `PAYSTACK_SECRET_KEY` and `PAYSTACK_WEBHOOK_SECRET` to local `.env.local` for local testing and to the Vercel project's Production environment variables for the live site. Keep both values private.
4. In Paystack Dashboard, set the webhook URL to `https://wounds-to-wings.vercel.app/api/payments/paystack/webhook`. The application validates the timestamped `Paystack-Signature` and accepts the `charge.success` event. It supports the older `x-paystack-signature` during transition.
5. Make a test payment and confirm that the dashboard shows the access expiry. Then switch both Vercel variables to the live values when the Paystack account is ready to receive live payments.

Checkout uses Paystack's hosted authorization page. The app grants access only after checking the transaction reference, successful status, exact amount, NGN currency, and account email. The callback verifies the transaction server-side; the webhook provides retry-safe fulfillment if the user does not return to the app.

## Access rules

- All users can read chapter summaries.
- Free practice is limited to five questions per chapter or random session. The full timed CBT is reserved for pass holders.
- The pass unlocks full chapter and random sessions plus the 50-question timed CBT.
- Each successful ₦700 payment adds 365 days, extending from the current expiry if the user renews early.

The database migration is in `prisma/migrations/20261218090000_annual_practice_pass`. Deploy it with `npx prisma migrate deploy` before deploying the payment-enabled application.
