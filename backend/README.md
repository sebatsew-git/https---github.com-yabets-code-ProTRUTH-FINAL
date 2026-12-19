# Backend database setup

The backend uses Prisma with the existing PostgreSQL tables. Set `DATABASE_URL`
to your Neon PostgreSQL connection string in `backend/.env` or the project-root
`.env`. The backend loads either location without replacing an already-set
environment value. If `DATABASE_URL` has no password component, the Prisma
commands add `PGUSER` and `PGPASSWORD` in memory. The `.env` file is not
rewritten, and connection values are not logged. Schema push and seed commands
prefer `DIRECT_URL`; otherwise they convert a Neon `-pooler` hostname to its
direct endpoint for those one-off operations.

Generate Prisma Client and synchronize the mapped schema with Neon:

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
