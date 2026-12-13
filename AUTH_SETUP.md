# Authentication and Resend SMTP

The authentication routes use the Neon database through Prisma's Neon adapter. New accounts always receive the `STUDENT` role; registration never accepts a role field. Sessions are opaque random tokens stored only as SHA-256 hashes in PostgreSQL and sent in an HTTP-only, same-site cookie.

## Resend SMTP configuration

In Resend, verify the sender domain you will use and create an API key with sending access. Add these server-only values to `.env.local` for local development and to the hosting provider's environment settings for deployment:

```dotenv
AUTH_URL="http://localhost:3000"
SMTP_HOST="smtp.resend.com"
SMTP_PORT="465"
SMTP_USER="resend"
SMTP_PASSWORD="re_your_resend_api_key"
SMTP_FROM="SamEduHub <no-reply@your-verified-domain.example>"
```

Use the HTTPS public app URL for `AUTH_URL` in production. Never prefix SMTP secrets with `NEXT_PUBLIC_` or commit `.env.local`.

For this Vercel deployment, set `AUTH_URL` to `https://wounds-to-wings.vercel.app` in **Vercel → Project Settings → Environment Variables** for Production, then redeploy. The app also falls back to Vercel's production domain when `AUTH_URL` is missing or mistakenly points to localhost.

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
