# SamEduHub — Wounds to Wings JAMB Practice

A Next.js application for focused JAMB practice on *Wounds to Wings*. The project uses TypeScript, Tailwind CSS, Prisma, Neon PostgreSQL, and Brevo SMTP for account emails.

## Requirements

- Node.js 20 or newer
- npm
- A Neon PostgreSQL database
- Brevo SMTP credentials for sending verification and password reset emails

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set `DATABASE_URL`, `AUTH_URL`, and the SMTP settings. Keep `.env.local` private and never commit it.

3. Generate the Prisma client and apply migrations:

   ```bash
   npm run db:generate
   npm run db:migrate -- --name init
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000).

See [NEON_SETUP.md](./NEON_SETUP.md) for database details and [AUTH_SETUP.md](./AUTH_SETUP.md) for Brevo SMTP and account setup.

## Available scripts

- `npm run dev` — start the local development server
- `npm run build` — create a production build
- `npm run start` — serve the production build
- `npm run db:generate` — generate Prisma Client
- `npm run db:migrate` — apply a development migration
- `npm run db:studio` — open Prisma Studio

## Security notes

- Secrets belong in environment variables; `.env.local` is ignored by Git.
- Public registration creates student accounts only. Promote an administrator from a trusted database console as described in `AUTH_SETUP.md`.
- Never commit the novel PDF, extracted copyrighted text, or private email/database credentials.
