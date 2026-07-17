# Google Sheets Setup

The spreadsheet is created and seeded automatically by `apps-script/Setup.gs` — you do not
create tabs or type headers by hand. This doc walks through running it once.

## 1. Create the Apps Script project

1. Go to [script.google.com](https://script.google.com) and sign in with the Google account
   that should own the data (this account becomes the "script owner").
2. Click **New project**.
3. Rename the project to `Family Fund Monitor` (top left, click "Untitled project").
4. This project is **standalone** — it is not bound to any existing spreadsheet. `Setup.gs`
   creates a brand-new spreadsheet for you and remembers its ID automatically.

## 2. Add all the backend files

In the Apps Script editor, for each file in `apps-script/` in this repo:

1. Click the **+** next to "Files" → **Script**.
2. Name it exactly the same as the source file, minus `.gs` (e.g. `Setup`, `Config`, `Router`).
3. Delete the placeholder content and paste in the matching file's contents.

Add all of these:

```text
Setup.gs
Config.gs
Validation.gs
SheetRepository.gs
CacheService.gs
Serializer.gs
FundService.gs
TransactionService.gs
Router.gs
Response.gs
Code.gs
```

Then open **Project Settings** (gear icon) → check **Show "appsscript.json" manifest file
in editor** → open `appsscript.json` in the editor and replace its contents with
`apps-script/appsscript.json` from this repo (sets the timezone and Web App access mode).

Save all files (`Ctrl+S` / `Cmd+S`).

## 3. Run the setup once

1. In the function dropdown at the top of the editor, select `setupFamilyFundMonitor`.
2. Click **Run**.
3. The first run asks you to authorize the script (it needs permission to create a
   spreadsheet in your Drive). Click **Review permissions** → choose your account →
   **Advanced** → **Go to Family Fund Monitor (unsafe)** → **Allow**. This warning is
   expected for any script you haven't published to the Workspace Marketplace; you wrote
   the code, so it's safe to approve.
4. Open **View → Logs** (or `Ctrl+Enter`). You'll see two lines:

   ```text
   Spreadsheet created: https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>
   SPREADSHEET_ID script property set to: <SPREADSHEET_ID>
   ```

5. Open that URL — you now have a spreadsheet named **Family Fund Monitor Database** with
   six tabs (`settings`, `funds`, `contributors`, `transactions`, `milestones`,
   `announcements`), header rows frozen and protected, dropdown validation on enum columns
   (`status`, `visibility`, `type`, `privacy_mode`, etc.), and seed data: 3 funds, 5
   contributors, 20 transactions across Sep 2025–Jul 2026, 4 milestones, 3 announcements —
   including one anonymous contributor, one alias contributor, one expense, one withdrawal,
   one refund, one adjustment, and one pending transaction (to confirm pending rows are
   correctly excluded from public totals).

The script records the new spreadsheet's ID in **Script Properties**
(`Project Settings → Script Properties → SPREADSHEET_ID`), so the backend
(`Config.getSpreadsheetId()`) finds it automatically — you don't copy/paste the ID anywhere.

## 4. Verify sharing is restricted

New files created via Apps Script/Drive are private to the creating account by default —
no extra step needed. If you want other family members to **edit** records directly in
Sheets:

1. Open the spreadsheet → **Share**.
2. Add their Google account with **Editor** access.
3. Do **not** enable "Anyone with the link" — the sheet itself must stay restricted. Public
   access happens only through the Apps Script Web App (next doc), which returns sanitized
   JSON, never the raw sheet.

## 5. Editing data going forward

- Add a new fund: append a row to `funds` with a unique `id`/`slug`.
- Record a contribution: append a row to `transactions` with `status = confirmed`.
- Never hand-edit the computed totals anywhere — there aren't any; the API computes
  `current_amount`, `progress_percent`, etc. from `transactions` on every request.
- To correct a mistake, add a `reversed` or `adjustment` row referencing the original
  transaction's `id` via `related_transaction_id` — don't delete confirmed rows.
- Re-running `setupFamilyFundMonitor` is blocked once `SPREADSHEET_ID` is set, so it will
  never overwrite live data by accident. To start over from scratch, delete the
  `SPREADSHEET_ID` script property first (`Project Settings → Script Properties`).

## Next step

Continue to [apps-script-deployment.md](apps-script-deployment.md) to deploy this same
project as a public read-only Web App.
