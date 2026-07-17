# Family Fund Monitor

Public-safe fund transparency site for family or invited viewers.

## Stack

- React + Vite + TypeScript
- TanStack Query
- Zod
- Google Apps Script Web App
- Private Google Sheets
- GitHub Pages

## Local development

```bash
npm install
npm run dev
npm run lint
npm run test
npm run test:e2e
npm run build
npm run preview
```

## Environment

Copy `.env.example` to `.env.local` and set `VITE_PUBLIC_API_BASE_URL` to your Apps Script deployment URL.

## Notes

- Frontend uses `HashRouter` for GitHub Pages compatibility.
- The repo includes sample mock data so the app can render without a live API.
- Google Sheets must stay private; the Apps Script web app is the only public read layer.

## Limitations

- Write workflows are intentionally out of scope.
- Production deployment requires a real Google Sheet and Apps Script deployment.
