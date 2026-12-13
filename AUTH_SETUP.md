# Authentication and Brevo SMTP

The authentication routes use the Neon database through Prisma's Neon adapter. New accounts always receive the `STUDENT` role; registration never accepts a role field. Sessions are opaque random tokens stored only as SHA-256 hashes in PostgreSQL and sent in an HTTP-only, same-site cookie.

## Brevo SMTP configuration

In Brevo, open **Settings → SMTP & API → SMTP**, copy the SMTP login, and create/copy an SMTP key. The SMTP password must be a Brevo SMTP key, not an API key or your Brevo account password. Verify the sender address/domain in Brevo. Add these server-only values to `.env.local` for local development and to Vercel's Production environment variables for deployment:

```dotenv
AUTH_URL="http://localhost:3000"
SMTP_HOST="smtp-relay.brevo.com"
SMTP_PORT="587"
SMTP_USER="your-brevo-smtp-login"
SMTP_PASSWORD="your-brevo-smtp-key"
SMTP_FROM="SamEduHub <no-reply@your-verified-domain.example>"
```

Brevo recommends port `587`; the app uses STARTTLS on that port. The SMTP host is `smtp-relay.brevo.com`; use the exact SMTP login shown in your Brevo SMTP settings (it may be an email address or a generated login). Never use the relay host as the username, and never use a Brevo API key as the SMTP password. Never prefix SMTP secrets with `NEXT_PUBLIC_` or commit `.env.local`.

Use the HTTPS public app URL for `AUTH_URL` in production. For this Vercel deployment, set it to `https://wounds-to-wings.vercel.app` in **Vercel → Project Settings → Environment Variables** for Production, then redeploy. The app also falls back to Vercel's production domain when `AUTH_URL` is missing or mistakenly points to localhost. Add all five `SMTP_*` variables to the Production environment and redeploy after changing them.

## Flows

- Registration creates a student account and emails a one-hour verification link.
- Login is available after verification and creates a 14-day database-backed session.
- Password reset links expire after 30 minutes and revoke all existing sessions when used.
- Email verification and reset links are single-use; auth endpoints apply database-backed rate limits.
- `/dashboard` requires a signed-in user. `/admin` requires an administrator role. Use `requireApiRole` in protected API handlers.

## Granting the first administrator

Create the account through normal registration, verify its email, then promote the intended account from a trusted database console:

```sql
UPDATE users
SET role = 'ADMIN'
WHERE email = 'admin@example.com'
  AND email_verified_at IS NOT NULL;
```

Do not expose an admin role selector in public registration.
