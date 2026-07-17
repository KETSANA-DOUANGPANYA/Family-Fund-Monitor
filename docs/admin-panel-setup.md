# Admin Panel Setup

The `/admin` page lets authorized family members record contributions, withdrawals,
expenses, adjustments, and refunds directly from the website instead of editing Google
Sheets by hand. It's a real write path, so it needs real authentication — this doc sets
that up.

## How it works

1. An admin visits `/#/admin` and signs in with a username and password.
2. Those two values are sent straight to the Apps Script backend (`doPost`) — never
   stored anywhere in the repo, never baked into the frontend build.
3. The backend hashes the submitted password (SHA-256 + a server-side pepper) and
   compares it against `ADMIN_USERNAME` / `ADMIN_PASSWORD_HASH` Script Properties. Only a
   match is allowed to write.
4. On success, the backend appends a row to the `transactions` sheet with
   `status = confirmed`, `created_by = <the username>`, and bumps an internal data
   version so every cached public response updates immediately (no waiting for the
   60–120s cache TTL described in [apps-script-deployment.md](apps-script-deployment.md)).

Nothing about the public read API changes — `/admin` is additive.

### Why this isn't a GitHub secret

It might seem natural to put the admin password in a GitHub Actions secret, since that's
where `VITE_PUBLIC_API_BASE_URL` lives. Don't — that variable feeds the **build step**
and ends up as a plain string inside the JS bundle GitHub Pages serves to everyone. A
password baked in there would be readable by anyone who opens the browser dev tools; it
would be worse than having no password at all. The password only ever needs to exist in
Apps Script **Script Properties**, which never touches git, GitHub, or the public bundle.
That's the same place `SPREADSHEET_ID` already lives, so this doc follows the same
pattern.

## 1. Set the pepper first

The password hash is computed from `password + pepper` together, so the pepper has to
exist before you can generate a valid hash.

**Project Settings → Script Properties → Add script property**:

| Property | Value |
|---|---|
| `PASSWORD_PEPPER` | any random string — mash the keyboard for 20+ characters, e.g. `xk29Lm3qP8vN5wZ1tR7cA4y`. Set once; you never type it in when logging in. |

If you ever change `PASSWORD_PEPPER` later, every previously generated hash becomes
invalid — you'd need to redo step 2 below.

## 2. Choose a username and password, and generate the password hash

The backend never stores your password in plain text — you generate the hash once, and
only that hash goes into Script Properties.

1. Open the Apps Script project (`script.google.com`, the same project as the read API).
2. Open the `AuthService.gs` file. Find this function near the bottom:

   ```js
   function generateAdminPasswordHash() {
     var CHOSEN_PASSWORD = "";
     ...
   }
   ```

3. Temporarily edit `CHOSEN_PASSWORD` to the password you want, e.g.
   `var CHOSEN_PASSWORD = "your-chosen-password";`
4. Save, then select `generateAdminPasswordHash` in the function dropdown at the top of
   the editor and click **Run**.
5. Open **View → Logs** (`Ctrl+Enter` / `Cmd+Enter`) — you'll see a 64-character hex hash.
   Copy it.
6. **Change `CHOSEN_PASSWORD` back to `""`** and save, so the real password isn't left
   sitting in the file. (It was never committed to git either way — you're only editing
   it live in the Apps Script editor.)

Now add the other two Script Properties (same **Project Settings → Script Properties**
screen as step 1):

| Property | Value |
|---|---|
| `ADMIN_USERNAME` | whatever username you want to log in with, e.g. `family_admin` — plain text, not hashed |
| `ADMIN_PASSWORD_HASH` | the hash you copied above |

## 3. Add the new backend files

Add these files from `apps-script/` to the project if you haven't already (some are new,
some are changes to files you already have from the earlier backend setup):

```text
AuthService.gs        (new — verifies username/password)
AdminService.gs        (new — contributor list for the admin form)
Config.gs              (changed — reads the properties above)
Validation.gs           (changed — adds enum/amount/date validators for write input)
SheetRepository.gs     (changed — adds appendRow)
TransactionService.gs  (changed — adds createTransaction)
Router.gs              (changed — adds POST routing)
Code.gs                (changed — adds doPost)
```

Save everything, then publish a new version: **Deploy → Manage deployments → pencil icon
→ Version: New version → Deploy** (same URL, same steps as in
[apps-script-deployment.md](apps-script-deployment.md#4-redeploying-after-code-changes)).

No frontend build changes or GitHub configuration are needed for this feature — the
`/admin` page works against whatever `VITE_PUBLIC_API_BASE_URL` is already configured.

## 4. Try it

1. Visit `/#/admin` (linked from the site footer as "ຜູ້ດູແລລະບົບ").
2. Sign in with the username/password from step 2. Fill in the form and submit a test
   contribution.
3. Confirm it appears immediately on the fund's page and in the `transactions` sheet with
   `created_by` set to the username you signed in with.
4. Try signing in with a wrong password to confirm you get a clear "username or password
   is incorrect" message rather than a silent failure or, worse, a successful write.

## Limitations (acceptable for a small family tool, worth knowing)

- **One shared account, not per-person.** Everyone who knows the password writes as the
  same `created_by` username. If you want per-person accountability later, the natural
  upgrade is a dedicated `admins` sheet with one row per person — ask if you want that
  built.
- **No session expiry / logout-everywhere.** The browser keeps the password in
  `sessionStorage` (cleared when the tab closes) and resends it with every write. Rotate
  the password (steps 1–2) if you ever suspect it leaked.
- **Change the password periodically** the same way you'd rotate any shared credential,
  especially if a device that had it logged in is lost or given away.

## Troubleshooting

- **"Username or password is incorrect"** — double check for typos, and confirm
  `PASSWORD_PEPPER` hasn't changed since the hash was generated (see step 1's warning).
- **"Missing ADMIN_USERNAME script property" / similar** — one of the three Script
  Properties from steps 1–2 isn't set yet.
- **Data doesn't show up on the site after a successful write** — the write itself bumps
  the cache version so this should be immediate; the admin form also calls
  `invalidateQueries` on the frontend after a successful submit specifically to handle
  this, so a stale view here would be worth reporting as a bug rather than assuming it's
  cache lag.
