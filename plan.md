# Family Fund Monitor — AI Agent Implementation Plan

> Project type: Public fund-monitoring website  
> Hosting: GitHub Pages  
> Data source: Private Google Sheets  
> Backend/API: Google Apps Script Web App  
> Default language: Lao  
> Currency: LAK  
> Timezone: Asia/Vientiane  
> Version: 1.0

---

## 1. Project Objective

Build a simple, transparent, mobile-friendly website that allows family members or invited viewers to monitor one or more shared financial goals.

The website must show:

- Total money collected
- Fund goal amount
- Remaining amount
- Progress percentage
- Who contributed
- Contribution amount
- Contribution date
- Recent contribution activity
- Monthly contribution summary
- Multiple funds at the same time

Example funds:

- Family car fund
- Emergency fund
- House fund
- Education fund
- Wedding fund
- Business startup fund

This application is a monitoring and transparency tool only. It must not receive payments, store bank passwords, hold users' money, act as a bank, or expose private Google Sheet data directly.

---

## 2. Recommended Architecture

```text
Authorized family member
        |
        | adds or edits records
        v
Private Google Sheets
        |
        | server-side read
        v
Google Apps Script Web App
        |
        | sanitized JSON API
        v
Static React/Vite Website
        |
        | GitHub Actions deployment
        v
GitHub Pages
        |
        v
Public or family viewers
```

### Architecture rules

1. Google Sheets must remain private.
2. Website visitors must never access the Google Sheet directly.
3. Google Apps Script acts as a read-only backend API.
4. GitHub Pages hosts only static frontend files.
5. Do not store Google credentials in the frontend.
6. Do not expose private transaction notes or banking information.
7. All balance calculations must come from transaction records.

---

## 3. Technology Stack

### Frontend

```text
React
Vite
TypeScript
React Router
TanStack Query
Zod
Tailwind CSS
Recharts
date-fns
Lucide React
Vitest
React Testing Library
Playwright
```

### Backend/API

```text
Google Apps Script
SpreadsheetApp
ContentService
CacheService
PropertiesService
Utilities
```

### Hosting

```text
GitHub Repository
GitHub Actions
GitHub Pages
Google Apps Script Web App
```

---

## 4. Product Scope

### MVP features

- Public homepage
- List of funds
- Multiple fund support
- Fund details page
- Total collected amount
- Goal amount
- Remaining amount
- Progress percentage
- Contribution history
- Contributor name or anonymous label
- Contribution date
- Contribution note
- Monthly contribution chart
- Recent activity
- Contributor summary
- Milestone list
- Fund status
- Last-updated timestamp
- Search and filters
- Responsive mobile interface
- Lao Kip formatting
- Lao-language UI
- Empty, loading, and error states
- Shareable fund URLs
- Public-safe CSV export
- Dark mode
- Basic SEO metadata

### Out of scope for MVP

- User registration
- Admin dashboard
- Website-based transaction creation
- Online payments
- Bank integrations
- Receipt upload
- Automatic bank reconciliation
- Password authentication
- Public fund creation
- Push notifications
- Native mobile applications

For MVP, administrators update Google Sheets directly.

---

## 5. User Roles

### Public viewer

Can view public funds, progress, contribution history, monthly charts, search records, export public-safe data, and share fund URLs.

Cannot edit records, see private notes, see bank account numbers, see hidden contributor identities, or access draft/private funds.

### Fund administrator

Can edit Google Sheets, add funds, add transactions, add contributors, add milestones, change visibility, correct transactions, and manage contributor privacy.

### System owner

Can manage the repository, Apps Script deployment, Google Sheet permissions, GitHub Pages, backups, and configuration.

---

## 6. Repository Structure

```text
family-fund-monitor/
├── apps/
│   └── web/
│       ├── public/
│       ├── src/
│       │   ├── app/
│       │   ├── components/
│       │   ├── features/
│       │   ├── hooks/
│       │   ├── lib/
│       │   ├── pages/
│       │   ├── styles/
│       │   └── types/
│       ├── index.html
│       ├── package.json
│       ├── tsconfig.json
│       └── vite.config.ts
├── apps-script/
│   ├── Code.gs
│   ├── Config.gs
│   ├── Router.gs
│   ├── SheetRepository.gs
│   ├── FundService.gs
│   ├── TransactionService.gs
│   ├── Serializer.gs
│   ├── Validation.gs
│   ├── CacheService.gs
│   ├── Response.gs
│   └── appsscript.json
├── docs/
│   ├── google-sheets-setup.md
│   ├── apps-script-deployment.md
│   ├── github-pages-deployment.md
│   ├── security.md
│   ├── backup-and-restore.md
│   └── migration-guide.md
├── .github/
│   └── workflows/
│       └── deploy-pages.yml
├── .env.example
├── .gitignore
├── README.md
└── plan.md
```

---

## 7. Google Sheets Design

Create one spreadsheet named:

```text
Family Fund Monitor Database
```

Create these tabs:

```text
settings
funds
contributors
transactions
milestones
announcements
```

Optional future tabs:

```text
audit_log
monthly_snapshots
```

Freeze row 1 in every sheet. Protect header rows, formula columns, and ID columns where appropriate. Use data validation for enum fields.

---

## 8. Sheet Schema

### 8.1 `settings`

| Column | Type | Required | Example |
|---|---|---:|---|
| key | string | yes | site_name |
| value | string | yes | KSN Family Funds |
| description | string | no | Website title |
| is_public | boolean | yes | TRUE |

Recommended rows:

```text
site_name
site_description
default_currency
default_locale
timezone
public_contact
privacy_notice
data_disclaimer
```

Defaults:

```text
default_currency = LAK
default_locale = lo
timezone = Asia/Vientiane
```

### 8.2 `funds`

| Column | Type | Required | Notes |
|---|---|---:|---|
| id | string | yes | Immutable unique ID |
| slug | string | yes | Unique URL slug |
| name | string | yes | Public fund name |
| short_description | string | yes | Card description |
| description | string | no | Full description |
| goal_amount_lak | integer | yes | Greater than zero |
| starting_amount_lak | integer | yes | Default zero |
| start_date | ISO date | yes | YYYY-MM-DD |
| target_date | ISO date | no | YYYY-MM-DD |
| status | enum | yes | draft, active, paused, completed, cancelled, archived |
| visibility | enum | yes | public, unlisted, private |
| cover_image_url | URL | no | Optional |
| show_contributors | boolean | yes | Default TRUE |
| show_leaderboard | boolean | yes | Default FALSE |
| show_transactions | boolean | yes | Default TRUE |
| owner_display_name | string | no | Organizer |
| created_at | ISO datetime | yes | Immutable |
| updated_at | ISO datetime | yes | Last update |

Example:

```text
id: FUND-CAR-001
slug: toyota-family-car
name: ກອງທຶນລົດ Toyota ຄອບຄົວ
goal_amount_lak: 450000000
starting_amount_lak: 0
status: active
visibility: public
```

### 8.3 `contributors`

| Column | Type | Required | Notes |
|---|---|---:|---|
| id | string | yes | Immutable |
| display_name | string | yes | Real or public name |
| public_alias | string | no | Alias |
| contributor_type | enum | yes | family, friend, company, anonymous, other |
| privacy_mode | enum | yes | full_name, alias, anonymous |
| active | boolean | yes | Default TRUE |
| created_at | ISO datetime | yes | Immutable |

Privacy rules:

```text
full_name => show display_name
alias => show public_alias
anonymous => show "ບໍ່ປະສົງອອກນາມ"
```

Do not store national IDs, bank account numbers, passwords, or unnecessary sensitive personal data.

### 8.4 `transactions`

This sheet is the source of truth for balances.

| Column | Type | Required | Notes |
|---|---|---:|---|
| id | string | yes | Unique, immutable |
| fund_id | string | yes | References funds.id |
| transaction_date | ISO date | yes | YYYY-MM-DD |
| type | enum | yes | contribution, withdrawal, expense, adjustment, refund |
| amount_lak | integer | yes | Positive integer |
| contributor_id | string | conditional | Required for named contribution |
| public_display_name | string | no | Snapshot label |
| payment_method | enum | no | cash, bank_transfer, qr, other |
| public_reference | string | no | Safe reference only |
| note_public | string | no | Public note |
| note_private | string | no | Never returned by API |
| status | enum | yes | pending, confirmed, rejected, reversed |
| related_transaction_id | string | no | Correction/reversal link |
| receipt_url | URL | no | Never public by default |
| created_by | string | yes | Administrator |
| created_at | ISO datetime | yes | Immutable |
| updated_at | ISO datetime | yes | Last update |

Balance rules:

```text
confirmed contribution => +amount
confirmed withdrawal => -amount
confirmed expense => -amount
confirmed refund => -amount
confirmed adjustment => signed adjustment rule
pending => 0
rejected => 0
reversed => 0 or offset using linked reversal
```

Store all amounts as positive integers. Do not silently delete confirmed transactions. Corrections must use adjustment or reversal records.

### 8.5 `milestones`

| Column | Type | Required |
|---|---|---:|
| id | string | yes |
| fund_id | string | yes |
| title | string | yes |
| target_amount_lak | integer | no |
| target_date | ISO date | no |
| status | enum | yes |
| description | string | no |
| achieved_at | ISO datetime | no |
| sort_order | integer | yes |

Statuses:

```text
planned
achieved
missed
cancelled
```

### 8.6 `announcements`

| Column | Type | Required |
|---|---|---:|
| id | string | yes |
| fund_id | string | yes |
| title | string | yes |
| content | string | yes |
| published | boolean | yes |
| published_at | ISO datetime | no |
| created_at | ISO datetime | yes |

---

## 9. Calculated Metrics

For every fund calculate:

```text
confirmed_contributions
confirmed_outflows
current_amount
remaining_amount
progress_percent
progress_bar_percent
contributor_count
confirmed_transaction_count
average_contribution
largest_contribution
last_contribution_at
days_remaining
monthly_total
```

Formula:

```text
current_amount =
    starting_amount_lak
  + confirmed contributions
  - confirmed withdrawals
  - confirmed expenses
  - confirmed refunds
  + net confirmed adjustments
```

```text
remaining_amount = max(goal_amount_lak - current_amount, 0)
progress_percent = (current_amount / goal_amount_lak) * 100
progress_bar_percent = min(progress_percent, 100)
```

All calculations must be covered by tests.

---

## 10. Google Apps Script API

Base URL:

```text
https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec
```

Use query-based routing because Apps Script Web Apps expose `doGet(e)`.

### Health

```http
GET /exec?action=health
```

### Site settings

```http
GET /exec?action=settings
```

Return only rows where `is_public = TRUE`.

### Fund list

```http
GET /exec?action=funds
```

Optional parameters:

```text
status=active
search=car
limit=20
offset=0
```

### Fund detail

```http
GET /exec?action=fund&slug=toyota-family-car
```

### Transactions

```http
GET /exec?action=transactions&fundId=FUND-CAR-001&limit=50&offset=0
```

Optional filters:

```text
type=contribution
from=2026-01-01
to=2026-12-31
search=ketsana
```

### Global summary

```http
GET /exec?action=summary
```

Return active fund count, completed fund count, total goal amount, total collected amount, contributor count, and last synchronization time.

---

## 11. Public API Response Rules

Never return:

```text
note_private
administrator email
private receipt URL
bank account number
phone number
real contributor name when privacy mode is alias
real contributor name when privacy mode is anonymous
private funds
draft funds
```

Unlisted funds must not appear in list endpoints, but may be accessed by exact slug. Private funds must never be returned by the public API.

---

## 12. Apps Script Files

Create:

```text
Code.gs
Config.gs
Router.gs
SheetRepository.gs
FundService.gs
TransactionService.gs
Serializer.gs
Validation.gs
CacheService.gs
Response.gs
appsscript.json
```

Responsibilities:

- `Code.gs`: implements `doGet(e)` and catches errors.
- `Config.gs`: reads Script Properties and constants.
- `Router.gs`: validates and routes actions.
- `SheetRepository.gs`: reads ranges in batches and converts rows to objects.
- `FundService.gs`: filters visibility and calculates fund summaries.
- `TransactionService.gs`: filters transactions, calculates totals, monthly series, and pagination.
- `Serializer.gs`: removes private fields and applies privacy rules.
- `Validation.gs`: validates IDs, slugs, dates, limits, and offsets.
- `CacheService.gs`: caches public responses.
- `Response.gs`: returns normalized JSON and errors.

---

## 13. Apps Script Backend Requirements

- Accept GET requests only for MVP.
- Use `ContentService` to return JSON.
- Read spreadsheet ID from Script Properties.
- Do not hardcode spreadsheet ID in public source code.
- Read ranges in batches.
- Avoid one spreadsheet call per row.
- Cache public results for 60–300 seconds.
- Use `Asia/Vientiane` timezone.
- Validate all inputs.
- Return structured errors.
- Skip invalid rows with logged warnings where safe.
- Never expose private columns.
- Never provide a public cache-clear endpoint.
- Do not implement unauthenticated write endpoints.
- Include `generatedAt` and `cacheSeconds` in responses.

Error response:

```json
{
  "success": false,
  "error": {
    "code": "FUND_NOT_FOUND",
    "message": "Fund was not found."
  },
  "requestId": "generated-request-id"
}
```

---

## 14. Frontend Routing

Routes:

```text
/
/funds/:slug
/funds/:slug/transactions
/about
/privacy
/404
```

For GitHub Pages, use `HashRouter` for MVP.

Example URL:

```text
https://username.github.io/family-fund-monitor/#/funds/toyota-family-car
```

This avoids refresh-related 404 errors on GitHub Pages.

---

## 15. Frontend Pages

### Home page

Display website title, explanation, active fund count, total goal, total collected, fund cards, completed funds, transparency notice, and last updated time.

### Fund detail page

Display fund name, status, description, goal, collected amount, remaining amount, progress, target date, days remaining, monthly chart, recent transactions, contributor summary, milestones, announcements, share action, CSV export, last update, and disclaimer.

### Transactions page

Display transaction date, contributor public name, amount, type, public note, payment method, and public reference.

Filters:

- Date range
- Transaction type
- Contributor search
- Pagination

### About page

Explain why the fund exists, who maintains records, how totals are calculated, what the website does not do, and how corrections are requested.

### Privacy page

Explain contributor privacy modes, public fields, hidden fields, correction process, and that no banking credentials are public.

---

## 16. UI and UX Requirements

- Lao language by default
- Mobile-first layout
- Responsive desktop layout
- Accessible contrast
- Keyboard-accessible navigation
- Loading skeletons
- Empty states
- API error states
- Dark mode
- Clear financial hierarchy
- Full amount values in tables
- Compact labels only as secondary information

LAK format:

```text
5,000,000 ກີບ
450,000,000 ກີບ
```

Compact labels:

```text
5 ລ້ານກີບ
450 ລ້ານກີບ
```

Dates must be stored in ISO format and displayed using Lao-friendly formatting.

---

## 17. API Client Requirements

Create a typed API client.

`.env.example`:

```env
VITE_PUBLIC_API_BASE_URL=https://script.google.com/macros/s/REPLACE_ME/exec
VITE_APP_NAME=Family Fund Monitor
VITE_DEFAULT_LOCALE=lo
VITE_DEFAULT_CURRENCY=LAK
```

Requirements:

- Validate responses with Zod.
- Use TanStack Query.
- Set reasonable stale time.
- Retry temporary errors only.
- Show last successful load time.
- Handle invalid JSON.
- Handle API quota/service errors.
- Keep Google-specific response handling outside UI components.

The Apps Script deployment URL is public and is not a secret.

---

## 18. Security Requirements

Mandatory:

- Google Sheet must be Restricted.
- Only trusted Google accounts may edit.
- Apps Script returns sanitized read-only JSON.
- No credentials in GitHub.
- No service-account JSON.
- No secrets in Vite variables.
- No private banking information.
- No full receipt images in public responses.
- Validate all parameters.
- Safely render all strings.
- Do not render untrusted HTML.
- Keep public and private models separate.
- Log server-side errors without returning stack traces.
- Back up the sheet regularly.
- Protect headers and formulas.

Never implement:

```text
Browser JavaScript
    -> Google Sheets API
    -> embedded Google service-account credentials
```

Never expose Google private keys, service-account JSON, OAuth refresh tokens, administrator passwords, or bank credentials.

---

## 19. Data Integrity Rules

- Every fund ID must be unique.
- Every transaction ID must be unique.
- Fund slug must be unique.
- Amount must be a positive integer.
- Confirmed transaction must have a date and creator.
- Fund ID must reference an existing fund.
- Adjustment must reference a transaction or include a clear reason.
- Reversal must reference the original transaction.
- Do not silently delete confirmed transactions.
- Do not manually type the authoritative current balance.
- Calculate balances from ledger records.
- Draft funds must not be public.
- Private funds must never leave the backend.
- Archived funds remain readable but should receive no new records.

---

## 20. Caching and Quota Strategy

Implement:

- Batch sheet reads
- Cache fund list for 120 seconds
- Cache fund detail for 60–120 seconds
- Cache settings for 300 seconds
- Avoid one spreadsheet call per transaction
- Avoid refresh intervals shorter than 60 seconds
- Do not poll continuously
- Provide a manual refresh button
- Use exponential backoff for temporary failures where applicable

Frontend refresh behavior:

```text
Initial load
Optional refresh when tab regains focus
Manual refresh button
No refresh more frequently than once per minute
```

---

## 21. GitHub Pages Deployment

Use GitHub Actions.

Create:

```text
.github/workflows/deploy-pages.yml
```

Expected workflow:

1. Trigger on push to `main`.
2. Checkout repository.
3. Configure Node.js.
4. Install dependencies with `npm ci`.
5. Run lint.
6. Run tests.
7. Build Vite frontend.
8. Upload Pages artifact.
9. Deploy to GitHub Pages.

Use official GitHub Pages actions where possible.

Repository configuration:

```text
Repository
-> Settings
-> Pages
-> Source
-> GitHub Actions
```

### Vite base path

For a project site:

```text
https://username.github.io/family-fund-monitor/
```

Set:

```ts
base: "/family-fund-monitor/"
```

For a custom domain or user site, use:

```ts
base: "/"
```

Make the base path configurable.

---

## 22. Google Apps Script Deployment

Document these steps:

1. Create Google Sheet.
2. Create all required tabs.
3. Add headers.
4. Add seed data.
5. Create Apps Script project.
6. Add `.gs` files.
7. Set timezone to Asia/Vientiane.
8. Add `SPREADSHEET_ID` to Script Properties.
9. Test `doGet`.
10. Deploy as Web App.
11. Execute as the script owner.
12. Allow access required for public read-only API.
13. Copy deployment URL.
14. Set `VITE_PUBLIC_API_BASE_URL`.
15. Verify the Google Sheet remains Restricted.
16. Test API from a logged-out browser.
17. Verify private columns are absent.

After Apps Script code changes, update the deployment version and re-test the public response.

---

## 23. Seed Data

Create at least three funds.

### Fund 1

```text
ID: FUND-CAR-001
Name: ກອງທຶນລົດ Toyota ຄອບຄົວ
Slug: toyota-family-car
Goal: 450,000,000 LAK
Status: active
Visibility: public
```

### Fund 2

```text
ID: FUND-EMERGENCY-001
Name: ກອງທຶນສຸກເສີນຄອບຄົວ
Slug: family-emergency-fund
Goal: 100,000,000 LAK
Status: active
Visibility: public
```

### Fund 3

```text
ID: FUND-EDUCATION-001
Name: ກອງທຶນການສຶກສາ
Slug: education-fund
Goal: 50,000,000 LAK
Status: completed
Visibility: public
```

Create at least:

- 5 contributors
- 20 transactions
- 4 milestones
- 3 announcements
- Transactions across at least 3 months
- One anonymous contributor
- One alias contributor
- One withdrawal or expense example
- One adjustment example

---

## 24. Testing Requirements

### Unit tests

Test LAK formatting, progress calculation, remaining balance, transaction sign mapping, privacy mapping, monthly grouping, date formatting, visibility filtering, pagination, invalid amounts, and duplicate IDs.

### Integration tests

Test fund list, fund detail, hidden private/draft funds, unlisted access by slug, paginated transactions, private-field removal, empty sheets, malformed rows, and Apps Script errors.

### End-to-end tests

Test homepage load, navigation, total calculations, transaction filters, mobile layout, Lao text, CSV sanitization, manual refresh, and GitHub Pages routing.

---

## 25. Documentation Requirements

Create:

```text
README.md
docs/google-sheets-setup.md
docs/apps-script-deployment.md
docs/github-pages-deployment.md
docs/security.md
docs/backup-and-restore.md
docs/migration-guide.md
```

README must include project overview, architecture, prerequisites, local development, environment variables, Google Sheet setup, Apps Script setup, GitHub Pages deployment, tests, limitations, and security warnings.

---

## 26. Local Development Commands

Expected commands:

```bash
npm install
npm run dev
npm run lint
npm run test
npm run test:e2e
npm run build
npm run preview
```

The agent must ensure all commands work.

---

## 27. Backup Plan

Document a manual backup process using Google Sheets download to Excel/CSV and storage in a private folder.

Optional future automation:

- Apps Script time-based trigger
- Copy spreadsheet to a private Google Drive folder
- Add date to backup file name

Example:

```text
Family-Fund-Backup-2026-07-17
```

Do not create public backups.

---

## 28. Migration Path

Google Sheets is suitable for family use, small community use, MVP validation, low write frequency, read-heavy public access, and a few administrators.

Move to Supabase/PostgreSQL when there is a need for admin login, browser-based editing, many administrators, more than roughly 10,000 transaction rows, automated payments, receipt uploads, stronger audit logs, real-time updates, complex permissions, public registration, or commercial production use.

Future architecture:

```text
Frontend
   |
   v
Supabase Auth
   |
   v
PostgreSQL
   |
   v
Row-Level Security
   |
   v
Storage and audit logs
```

---

## 29. Implementation Phases

### Phase 0 — Setup

Initialize repository, create Vite React TypeScript app, add linting/tests, create Sheet templates, seed data, and Apps Script project.

### Phase 1 — Backend API

Implement router, repository, services, privacy serializer, calculations, caching, and deploy Apps Script API.

### Phase 2 — Frontend

Implement app shell, homepage, fund cards, detail page, transaction page, charts, Lao formatting, loading states, and errors.

### Phase 3 — Quality

Add unit, integration, and Playwright tests. Validate mobile design, privacy, and financial calculations.

### Phase 4 — Deployment

Configure GitHub Actions, enable GitHub Pages, deploy frontend, configure API URL, verify production, and finish documentation.

### Phase 5 — Post-MVP

Collect feedback, improve design, add custom domain, evaluate admin portal, evaluate Supabase migration, and consider notifications.

---

## 30. Definition of Done

The project is complete when:

- GitHub Pages deployment works.
- Website loads through HTTPS.
- Google Sheet remains private.
- Apps Script returns sanitized JSON.
- At least three funds work simultaneously.
- Totals are calculated from transactions.
- Contribution history shows who paid according to privacy mode.
- Private notes are not exposed.
- Private and draft funds are hidden.
- Lao Kip formatting is correct.
- Mobile layout works.
- Charts render correctly.
- Manual refresh works.
- All required tests pass.
- GitHub Actions build passes.
- README and setup documentation are complete.
- No credentials exist in the repository.
- Backup procedure is documented.
- Known limitations are documented.

---

## 31. AI Agent Instructions

The AI agent must:

1. Read this full document before coding.
2. Build only the MVP scope.
3. Use TypeScript strict mode.
4. Keep code modular and documented.
5. Never expose credentials.
6. Keep Google Sheets private.
7. Use Apps Script as the only public data layer.
8. Implement GET-only API for MVP.
9. Keep public and private data types separate.
10. Apply contributor privacy in backend serialization.
11. Calculate balances from transactions.
12. Test all financial calculations.
13. Use batch reads and caching.
14. Use HashRouter for reliable GitHub Pages routing.
15. Create GitHub Actions deployment.
16. Create sample Google Sheet data.
17. Create all required documentation.
18. Do not implement payments.
19. Do not implement authentication unless explicitly requested.
20. Do not commit or push unless explicitly instructed.
21. At completion, report files created, files changed, architecture, setup commands, deployment steps, test results, security review, limitations, and recommended next phase.

---

## 32. Final Technical Decision

Use:

```text
GitHub Pages
+ React/Vite/TypeScript
+ Google Apps Script Web App
+ Private Google Sheets
```

This is the preferred MVP because hosting can be free, family members can maintain data in Google Sheets, the website is read-only, multiple funds are supported, no server must be managed, and migration to PostgreSQL remains possible.

The most important rule is:

```text
Never connect the browser directly to a private Google Sheet using embedded credentials.
```

The public website must access only sanitized JSON returned by Google Apps Script.

---

## 33. Official References

- GitHub Pages publishing source:  
  https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

- GitHub Pages custom workflows:  
  https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

- Google Apps Script Web Apps:  
  https://developers.google.com/apps-script/guides/web

- Google Apps Script Content Service:  
  https://developers.google.com/apps-script/guides/content

- Google Apps Script quotas:  
  https://developers.google.com/apps-script/guides/services/quotas

- Google Sheets API limits:  
  https://developers.google.com/workspace/sheets/api/limits

Provider rules and quotas may change. Recheck official documentation before production deployment.
