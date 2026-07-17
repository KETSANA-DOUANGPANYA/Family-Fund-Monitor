# GitHub Pages Deployment

This repo deploys as a **project site**:
`https://<github-username>.github.io/Family-Fund-Monitor/`

## 1. Push the repo

```bash
git init
git remote add origin git@github.com:KETSANA-DOUANGPANYA/Family-Fund-Monitor.git
git add .
git commit -m "Initial commit"
git branch -M main
git push -u origin main
```

`.env` is git-ignored, so your real Apps Script deployment URL never ends up in the repo —
see step 3 below for how the live build gets it instead.

## 2. Enable Pages with the Actions source

1. On GitHub: **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions** (not "Deploy from a
   branch").
3. That's it — no branch/folder to pick. The workflow at
   [.github/workflows/deploy-pages.yml](../.github/workflows/deploy-pages.yml) handles the
   rest on every push to `main`: install → lint → test → build → upload → deploy.

## 3. Set the live API URL as a repository variable

The Apps Script Web App URL is public and not a secret (per
[docs/security.md](security.md)), but it shouldn't be hardcoded in the workflow file either
— that would mean editing code every time you redeploy the backend. Instead:

1. **Settings → Secrets and variables → Actions → Variables tab** (not "Secrets" — this
   value isn't sensitive, and Secrets get masked in logs which just makes debugging harder
   for no benefit here).
2. **New repository variable**:
   - Name: `VITE_PUBLIC_API_BASE_URL`
   - Value: your deployment URL, e.g.
     `https://script.google.com/macros/s/AKfycb.../exec`
3. Save.

If you skip this step, the workflow still builds and deploys successfully — the frontend
falls back to its built-in mock data (same as local dev without `.env`), so the site is
never broken, it just won't show real numbers until the variable is set.

The workflow already reads this into the build:

```yaml
env:
  VITE_BASE_PATH: /Family-Fund-Monitor/
  VITE_PUBLIC_API_BASE_URL: ${{ vars.VITE_PUBLIC_API_BASE_URL }}
```

## 4. Verify

1. **Actions** tab → watch the `Deploy Pages` run finish (checkout → lint → test → build →
   deploy).
2. Visit `https://<github-username>.github.io/Family-Fund-Monitor/`.
3. Confirm:
   - The three funds show real progress numbers (not all `0 ກີບ`) once step 3 above is
     done.
   - Refreshing on a deep link like `.../#/funds/toyota-family-car` does **not** 404 — the
     app uses `HashRouter` specifically so GitHub Pages' lack of SPA rewrite support
     doesn't matter.
   - Dark mode toggle and mobile layout work as expected.

## 5. Redeploying

Every push to `main` re-runs the whole pipeline automatically — lint and test failures
block the deploy, so a broken build never goes live. No manual "publish" step.

## Troubleshooting

- **Blank page / broken asset paths (404s for `.js`/`.css` in the browser console)** — the
  base path is wrong. It must exactly match the repo name, case-sensitive:
  `/Family-Fund-Monitor/`. This is already set in the workflow; only relevant if you
  renamed the repo or fork it under a different name.
- **Site shows mock data instead of real numbers** — the `VITE_PUBLIC_API_BASE_URL`
  repository variable (step 3) isn't set, or still contains a placeholder. Re-check
  **Settings → Secrets and variables → Actions → Variables**.
- **Workflow fails on `npm run lint` or `npm run test`** — the same commands that pass
  locally must pass in CI; run them locally first (`npm run lint && npm run test`) before
  pushing.
- **Pages tab shows "not built" / no URL** — the Actions run either hasn't finished yet or
  failed; check the **Actions** tab for the actual error before assuming Pages
  configuration is wrong.
