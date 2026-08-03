# Running It

## Requirements

- Node.js v25.2.1 (or compatible)
- npm

## First-time setup (from a clean clone)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create a `.env` file** in the project root (this is gitignored and not included in the repository) with:
   ```
   DATABASE_URL="file:./dev.db"
   ```

3. **Generate the Prisma Client.** This step is required because the generated client output folder (`app/generated/prisma`) is not committed to the repository:
   ```bash
   npx prisma generate
   ```

4. **Apply database migrations.** `dev.db` is committed with the schema already applied, but this step is included to ensure the database is fully up to date with the latest migrations:
   ```bash
   npx prisma migrate deploy
   ```

5. **Run the app**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`.

## Running the tests

Tests run against a separate, throwaway SQLite database (`test.db`), not the main `dev.db`, so they never touch real application data.

1. **One-time: create and migrate the test database** (only needs to be done once, or whenever the schema changes):
   ```bash
   # PowerShell:
   $env:DATABASE_URL="file:./test.db"; npx prisma migrate deploy

   # macOS/Linux:
   DATABASE_URL="file:./test.db" npx prisma migrate deploy
   ```

2. **Run the tests:**
   ```bash
   npm run test
   ```
   This runs the full Vitest suite (`tests/tasks.test.js`), which resets the test database before each test and covers task creation/persistence, archiving, and the overdue-flagging logic.

---

*The preceding document was reviewed and edited with the assistance of: Claude-Web[Claude Sonnet 5]*
