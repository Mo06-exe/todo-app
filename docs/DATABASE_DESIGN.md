# Database Design

This project uses SQLite as its database, accessed through Prisma ORM. The schema is defined in `prisma/schema.prisma` and applied via Prisma Migrate.

## Tables

### Topic

| Column       | Type    | Notes                                   |
|--------------|---------|------------------------------------------|
| `id`         | Int     | Primary key, auto-increment              |
| `name`       | String  | Unique - used as the display label       |
| `is_deleted` | Boolean | Default `false`                          |

A topic is never physically deleted from the database. Instead, `is_deleted` is set to `true`, which removes it from the "select a topic" list shown when creating or editing a task, without breaking the reference held by any existing task that already points to it.

### Task

| Column        | Type    | Notes                                                        |
|---------------|---------|----------------------------------------------------------------|
| `id`          | Int     | Primary key, auto-increment                                    |
| `title`       | String  |                                                                  |
| `description` | String  |                                                                  |
| `due_date`    | String  | Stored as an ISO date string (e.g. `"2026-08-04"`)              |
| `topic_id`    | Int     | Foreign key → `Topic.id`                                        |
| `status`      | String  | One of `"Todo"`, `"InProgress"`, `"Complete"`. Default `"Todo"` |
| `is_archived` | Boolean | Default `false`                                                 |

Like `Topic`, a `Task` is never physically deleted. Archiving is represented by setting `is_archived` to `true`, which removes the task from the active list while leaving the row (and all its data) intact and viewable in the archive.

## Relationships

`Task.topic_id` is a foreign key referencing `Topic.id` - a **many-to-one** relationship: many tasks can share the same topic, but each task has exactly one topic. In Prisma this is expressed as a `topic` relation field on `Task` (`@relation(fields: [topic_id], references: [id])`) with a corresponding back-reference `tasks Task[]` on `Topic`, which allows querying either side of the relationship (e.g. fetching a task with its topic included, via `include: { topic: true }`).

## Design decisions worth calling out

- **`status` is a plain string, not a native enum.** SQLite has no native enum type, and Prisma's SQLite connector does not support enums either. The three valid values are enforced at the application layer (in the API routes) rather than by the database schema.
- **Overdue status is not stored.** A task being "overdue" is derived at read time from `due_date` and `status` (`due_date` is in the past **and** `status !== "Complete"`), rather than being written to a column. This avoids the value going stale if a task's due date or status changes after the fact.
- **Archiving and deletion are represented as boolean flags (`is_archived`, `is_deleted`), not by removing rows.** This matches the brief's requirement that tasks can never be deleted, only archived, and keeps the same pattern consistent for topics.

---

*The preceding document was reviewed and edited with the assistance of: Claude-Web[Claude Sonnet 5]*
