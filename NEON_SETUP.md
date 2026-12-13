# Connect this app to Neon

The app uses Prisma Client with Prisma's Neon driver adapter from server-only code. Prisma remains the schema and migration tool for the application's relational data model.

1. In the Neon console, open the intended project and branch. Choose **Connect**, select the pooled connection option, and copy the PostgreSQL connection string. The hostname should include `-pooler` for serverless use.
2. Create `.env.local` in the project root (it is git-ignored) and set:

   ```dotenv
   DATABASE_URL="postgresql://..."
   ```

3. Install dependencies and generate Prisma Client:

   ```powershell
   npm install
   npx prisma generate
   ```

4. Apply the schema when you are ready to initialize/update the database:

   ```powershell
   npx prisma migrate dev --name init
   ```

5. Start the Next.js app and request `/api/health/database`. A successful response reports the connected database name; the connection string is never returned.

Do not prefix `DATABASE_URL` with `NEXT_PUBLIC_`; it must remain server-side. Use the same secret in the deployment provider's server environment settings.
