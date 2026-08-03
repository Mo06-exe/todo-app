# Third-Party Code

This document lists the libraries and packages installed for this project, and the reason each was chosen.

## Core dependencies

**Next.js (`next`)** - Specified by the lab brief as the required framework. Used for both the frontend (App Router pages) and the backend (API route handlers), so no separate server framework (e.g. Express) was needed.

**Prisma (`prisma`, `@prisma/client`)** - Introduced to me by a teammate as a way to work with the database without hand-writing SQL. Once I started using it, the migration workflow (`prisma migrate dev`) and type-safe relation queries (e.g. `topic: { connect: { id } } }`) made schema changes and foreign-key handling easier to reason about than raw SQL would have been.

**`@prisma/adapter-better-sqlite3`** - Required after `new PrismaClient()` threw a `PrismaClientInitializationError`: newer Prisma versions removed their built-in database connector and now require an explicit driver adapter matching the target database. `better-sqlite3` was chosen as the underlying driver for its fast, synchronous, in-process queries, avoiding the async overhead of other SQLite drivers.

**`@types/better-sqlite3`** - TypeScript type definitions for the underlying `better-sqlite3` driver used by the adapter above.

## Styling

**Tailwind CSS (`tailwindcss`, `@tailwindcss/postcss`)** - Utility-first CSS used to implement the task list UI, avoiding hand-written custom CSS for layout and styling.

## Testing

**Vitest (`vitest`)** - Chosen over Jest for having fewer setup dependencies and configuration overhead, which made getting a working test suite running faster.

## Other

**`dotenv`** - Loads environment variables (e.g. `DATABASE_URL`) from `.env` at runtime.

**TypeScript (`typescript`, `@types/node`, `@types/react`, `@types/react-dom`)** - Type-checking for the codebase.

**ESLint (`eslint`, `eslint-config-next`)** - Linting, included by the Next.js scaffold.

---

*The preceding document was reviewed and edited with the assistance of: Claude-Web[Claude Sonnet 5]*
