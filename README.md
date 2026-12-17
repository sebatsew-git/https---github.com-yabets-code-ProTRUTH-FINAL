# Pro TRUTH LMS

```text
proTRUTH-LMS/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── models/
│   │   │   ├── Admin.js
│   │   │   ├── Folder.js
│   │   │   ├── Media.js
│   │   │   └── Tag.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── admins.js
│   │   │   ├── folders.js
│   │   │   ├── media.js
│   │   │   ├── tags.js
│   │   │   └── study-assistant.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── upload.js
│   │   ├── utils/
│   │   │   └── site-settings.js
│   │   └── index.js
│   ├── uploads/
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   └── learning-portal/
│   │   │       ├── LearningPortal.tsx
│   │   │       └── StudyAssistant.tsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Admin.jsx
│   │   │   ├── Portal.jsx
│   │   │   └── NotFound.jsx
│   │   ├── styles/
│   │   │   └── styles.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Neon database configuration

Set `DATABASE_URL` in `backend/.env` to the Neon PostgreSQL connection string.
Set `JWT_SECRET` and `APP_GEMINI_API_KEY` in the same file.

## Run locally

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
