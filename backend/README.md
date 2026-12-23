# Backend database setup

The backend uses Prisma with PostgreSQL. Set `DATABASE_URL`
to your Prisma Postgres connection string in `backend/.env` or the project-root
`.env`. The backend loads either location without replacing an already-set
environment value. If `DATABASE_URL` has no password component, the Prisma
commands add `PGUSER` and `PGPASSWORD` in memory. The `.env` file is not
rewritten, and connection values are not logged. Schema push and seed commands
prefer `DIRECT_URL`; use the Prisma Postgres connection string for both values.

Generate Prisma Client and synchronize the schema with Prisma Postgres:

```bash
npm run db:generate --prefix backend
npm run db:push --prefix backend
npm run db:seed --prefix backend
```

The schema maps to the existing `admins`, `folders`, `tags`, `media`, and
`media_tags` tables, and adds the LMS models used by the initial seed. The seed
creates profile records without passwords; it does not create login credentials
or an `admins` login. Set `JWT_SECRET` and `APP_GEMINI_API_KEY` in the
environment as before.

## PostgreSQL file storage

LMS uploads and newly uploaded admin media are stored as PostgreSQL `bytea`
content alongside their metadata. The configured Prisma Postgres database
stores both the records and file data. Files are served only through
authenticated API routes.

Uploads are capped at 5 MB for learner/course files and 10 MB for admin media.
Storing file bytes in Postgres increases database storage and backup usage;
consider an object-storage service if uploads grow substantially.

After adding the nullable file-content columns, apply the schema and regenerate
the Prisma client:

```bash
npm run db:generate --prefix backend
npm run db:push --prefix backend
```
