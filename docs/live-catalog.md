# Live catalogue integration

The Course Catalogue, Resource Library and Assessments views read from the Prisma-backed catalogue API. Changes to the underlying records appear when the view is opened again.

| Endpoint | Data |
| --- | --- |
| `GET /api/catalog/courses` | Published courses and their ordered module summaries |
| `GET /api/catalog/resources` | Public resource metadata and external links |
| `GET /api/catalog/assessments` | Assessment summaries for published courses |

These endpoints use the application's existing signed-in request handling. The resource list currently includes public resources only. The assessment view displays instructions and due dates.

## Scope and remaining work

The curriculum studio and course management editor still keep their drafts in the browser. Their changes do not yet write to the database. The catalogue does not yet provide lesson playback, enrollment or progress tracking. Assessment creation, submissions, grading, analytics, book assignments and design publishing remain to be integrated. Stored resource files are not yet opened from the library.

## Build verification

Run `npm run build` from the repository root. This checks the backend and frontend TypeScript builds and produces the frontend bundle. A successful build does not verify the deployed database or end-to-end workflows.
