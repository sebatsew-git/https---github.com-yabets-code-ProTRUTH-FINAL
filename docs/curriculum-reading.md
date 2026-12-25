# Curriculum reading workspace

The Curriculum Management course builder contains a module selector and a rich text editor. Choose a module, add reading parts, set their requirements, and reorder them. PDF and DOCX imports extract readable text. TXT imports use paragraphs. Review imported formatting, especially PDF tables, images and scanned pages.

Use **Simulate reading** to preview the sequence. The simulation measures visible blocks while the window has focus. Its progress lasts only for the preview session.

## Data model

The Prisma schema adds `ReadingPart`, `ReadingPartProgress`, `ReadingPartVersion` and `ReadingDocument`. The local migration plan is in `migrations/app/20261225T1932_reading_parts`. The contract files are in `backend/src/prisma`.

## Current limitations

The editor currently holds changes in the curriculum workspace state. The new tables are not connected to the editor or the student portal. Saving, publishing, document retention and progress persistence still need backend integration. The simulation does not enforce access to real student content. The migration has not been applied to a database.

## Run locally

From the repository root, run `npm install`, then `npm run dev --workspace frontend`. Open the app, navigate to Curriculum Management, and select a course and module. Add a part, edit or import content, and choose **Simulate reading** to inspect the preview.

Run `npm run build` to compile both applications. The document import libraries load when needed.
