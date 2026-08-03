# Todo App

A local todo application built with Next.js and SQLite for COMS3011A Lab 1. Runs entirely on the user's machine. No deployment, no accounts, single user.

## Requirements

- Node.js v25.2.1 (or compatible)
- npm

## Running It

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create a `.env` file** in the project root (gitignored, not included in the repository) with:
   ```
   DATABASE_URL="file:./dev.db"
   ```

3. **Generate the Prisma Client.** Required because the generated client output folder (`app/generated/prisma`) is not committed:
   ```bash
   npx prisma generate
   ```

4. **Apply database migrations.** `dev.db` is committed with the schema already applied, but this step ensures the database is fully up to date:
   ```bash
   npx prisma migrate deploy
   ```

5. **Run the app**
   ```bash
   npm run dev
   ```
   Available at `http://localhost:3000`.

### Running the tests

Tests run against a separate, throwaway SQLite database (`test.db`), not the main `dev.db`.

1. **One-time: create and migrate the test database:**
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
   Runs the full Vitest suite (`tests/tasks.test.js`), covering task creation/persistence, archiving, and overdue-flagging logic.

## Documentation

- [Third-Party Code](./docs/THIRD_PARTY_CODE.md)
- [Database Design](./docs/DATABASE_DESIGN.md)

## AI Usage

This repository makes use of AI code generation using the following tools: Claude-Web[Claude Sonnet 5], GitHub Copilot[auto@1.0].

This repository makes use of AI in-line editing using the following tools: GitHub Copilot[auto@1.0].

This repository does not use AI code review.

### Summary of use

- **Claude-Web[Claude Sonnet 5]** - Used throughout development in a conversational/tutoring format: planning the database schema, working through Next.js App Router and Prisma concepts, debugging (e.g. the driver adapter setup, relative import paths, sorting by a relation field), and direct code generation for the merged task UI (create/edit/archive/sort, overdue display) based on visual designs I supplied. Full transcripts are included as part of this submission.
- **GitHub Copilot[auto@1.0]** - Used for smaller inline fixes and generation: correcting the fixed status values, fixing a directory-mismatch error, fixing the `orderBy` sorting error (including sorting by topic name), and generating part of the click-to-edit frontend interaction.
