# Apps Script Deployment

This assumes you've already completed
[google-sheets-setup.md](google-sheets-setup.md) — the spreadsheet exists and
`SPREADSHEET_ID` is set in Script Properties.

## 1. Deploy as a Web App

In the same Apps Script project (`script.google.com`):

1. Click **Deploy** (top right) → **New deployment**.
2. Click the gear icon next to "Select type" → **Web app**.
3. Fill in:
   - **Description**: `v1` (or anything; bump this each redeploy so you can tell versions apart).
   - **Execute as**: `Me (<your account>)` — the app always runs with your permissions,
     regardless of who calls it. This is what keeps the underlying Sheet private while the
     API is public.
   - **Who has access**: `Anyone` — this makes the endpoint publicly reachable without a
     Google login. It only ever returns the sanitized JSON `Response.gs` builds; it never
     exposes the spreadsheet itself.
4. Click **Deploy**.
5. You'll be asked to authorize again the first time — same "unsafe" warning as before,
   same reason (unpublished script you wrote yourself). Approve it.
6. Copy the **Web app URL**. It looks like:

   ```text
   https://script.google.com/macros/s/AKfycb.../exec
   ```

## 2. Verify it works before wiring up the frontend

Test each action with `curl` (replace `<URL>` with your deployment URL). Apps Script Web
Apps always respond with a `302 Moved Temporarily` redirect to a
`script.googleusercontent.com` URL before returning the actual body — pass `-L` so `curl`
follows it, otherwise you'll see an HTML "Moved Temporarily" page and think something is
broken when it isn't:

```bash
curl -sL "<URL>?action=health"
curl -sL "<URL>?action=settings"
curl -sL "<URL>?action=funds"
curl -sL "<URL>?action=fund&slug=toyota-family-car"
curl -sL "<URL>?action=transactions&fundId=FUND-CAR-001"
curl -sL "<URL>?action=milestones&fundId=FUND-CAR-001"
curl -sL "<URL>?action=announcements&fundId=FUND-CAR-001"
curl -sL "<URL>?action=summary"
```

Each should return `{"success": true, ...}` with a `data` field. Specifically check:

- `funds` — returns exactly the 3 seeded funds, each with a `summary` object
  (`current_amount`, `progress_percent`, etc. — not zero).
- `fund&slug=...` for a slug that doesn't exist → `"data": null`, still `"success": true`.
- `transactions` — no `note_private` or `receipt_url` field anywhere in the response.
- An invalid action (`?action=nope`) → `"success": false` with an `error.code`, not a raw
  stack trace.

Also confirm from a **logged-out / incognito browser window** that the URL loads — this
proves anonymous public access is actually working, not just access for your own account.

## 3. Wire it into the frontend

In this repo's `.env` (create it from `.env.example` if it doesn't exist):

```env
VITE_PUBLIC_API_BASE_URL=<your deployment URL>
```

The frontend ([apps/web/src/lib/client.ts](../apps/web/src/lib/client.ts)) falls back to
built-in mock data whenever this URL is unset or still contains `REPLACE_ME` — so leaving
it as a placeholder is safe for local development, but the real deployment URL must be set
for `npm run build` / GitHub Pages to show live data.

Restart the dev server (`npm run dev`) after changing `.env` — Vite only reads env files at
startup.

## 4. Redeploying after code changes

Apps Script Web App URLs are versioned. Editing the `.gs` files and saving does **not**
change what the live URL serves — you must publish a new version:

1. **Deploy** → **Manage deployments**.
2. Click the pencil icon on the existing deployment.
3. Under **Version**, choose **New version**.
4. Click **Deploy**.

The Web App URL stays the same across versions, so you don't need to update `.env` again
after the first deployment.

## 5. Cache behavior to be aware of

Responses are cached server-side (`CacheService`, wired through `AppCache.getOrSet` in
`Router.gs`) for:

| Action | Cache TTL |
|---|---|
| `settings` | 300s |
| `funds` | 120s |
| `fund` | 90s |
| `transactions` | 60s |
| `milestones` / `announcements` | 300s |
| `summary` | 120s |

So after editing a row in the Sheet, changes can take up to the TTL above to show up
publicly. There is intentionally no public cache-clear endpoint (would allow anyone to
force excessive spreadsheet reads). If you need to see a change immediately while testing,
wait out the TTL or temporarily lower the value in `Config.gs`'s `CACHE_SECONDS` map and
redeploy a new version.

## Troubleshooting

- **`ບໍ່ພົບສະຄຣິບຟັງຊັນ: doGet` ("Script function not found: doGet")** — the deployed
  version doesn't have `Code.gs` in it. Either you haven't added all 10 backend files yet
  (see step 2 of [google-sheets-setup.md](google-sheets-setup.md)), or you added them
  *after* deploying — editing/saving files does not update a live deployment. Go to
  **Deploy → Manage deployments** → pencil icon → **Version: New version** → **Deploy**.
- **`curl` shows an HTML "Moved Temporarily" page instead of JSON** — you forgot `-L`.
  Apps Script Web Apps always 302-redirect to `script.googleusercontent.com` before
  returning the real response; this is normal, not an error.
- **`Missing SPREADSHEET_ID script property`** — Setup didn't finish, or you're looking at
  a different Apps Script project than the one where you ran `setupFamilyFundMonitor`.
  Check **Project Settings → Script Properties**.
- **403 / "Google hasn't verified this app"** — expected for personal scripts; click
  through **Advanced → Go to (unsafe)**. This does not affect end users hitting the
  deployed Web App URL, only you authorizing the script itself.
- **CORS error in the browser console** — almost always means the URL is wrong (typo,
  still the placeholder, or an old/deleted deployment) rather than an actual CORS
  configuration problem; Apps Script Web Apps allow anonymous cross-origin `GET` by
  default when access is set to "Anyone". Re-check the URL and that "Anyone" access was
  selected in step 1.
- **Data looks stale** — see the cache table above.

## Next step

Continue to [github-pages-deployment.md](github-pages-deployment.md) to publish the
frontend itself.
