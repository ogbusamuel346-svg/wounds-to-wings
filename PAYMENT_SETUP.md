# Flutterwave annual practice pass

The annual practice pass is initially set to **₦700 for 12 months**. Checkout is hosted by Flutterwave; the server verifies the transaction before granting access.

An administrator can change the price from **Admin → Subscription settings**. The new price applies to future checkouts; existing payment references retain the amount recorded when they were created.

## Configure Vercel

1. In your Flutterwave dashboard, copy the **Secret Key** for the mode you plan to use (test keys for testing, live keys for real payments).
2. Add these server environment variables in Vercel:
   - `FLW_SECRET_KEY` — Flutterwave Secret Key.
   - `FLW_SECRET_HASH` — a strong random value you create and also enter in the Flutterwave webhook settings.
3. In Flutterwave, open **Settings → Webhooks** and set the URL to `https://wounds-to-wings.vercel.app/api/payments/flutterwave/webhook`. Set the secret hash to the same value as `FLW_SECRET_HASH`, enable payment event notifications, and enable retries.
4. Deploy the app after adding the environment variables.

Do not add the Secret Key to browser code, commit it, or send it in chat. Test with Flutterwave test keys before switching Vercel to live keys. The app checks the verified transaction reference, successful status, exact NGN 700 amount, currency, and customer email. The webhook also verifies the transaction with Flutterwave before granting access.

Paystack credentials and webhook settings for your other website do not need to change.
