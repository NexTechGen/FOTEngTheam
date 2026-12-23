# FOT Engineering – Google Sheets + Apps Script Download Approval System

## What this implements
- Website form submits request to a Google Apps Script Web App endpoint.
- Apps Script validates input, stores request in Google Sheets (Asia/Colombo), emails admin.
- Admin email contains **Give Download Access** / **Not Authorised Person** buttons.
- Buttons open a secure confirmation page (GET) and require explicit POST confirmation (no irreversible GET action).
- On approval: status updated, requester receives Google Drive link (from Script Properties). 
- On rejection: status updated, requester receives polite rejection email.
- Tokens are cryptographically random, stored as SHA-256 hashes, single-use, and time-limited.

## 1) Google Sheet structure
Create a Google Sheet (or let the script use the bound spreadsheet). The script creates headers automatically (`setupSpreadsheet()`).

### Sheet: `Download Requests`
| Column | Description |
|---|---|
| Request ID | Unique ID (`FOT-DR-YYYYMMDD-HHMMSS-XXXX`) |
| Request Date | `yyyy-MM-dd` (Asia/Colombo) |
| Request Time | `HH:mm:ss` (Asia/Colombo) |
| Requester Full Name | From form |
| Requester Email | From form |
| Institution | Optional |
| Country | Optional |
| Intended Use | Optional |
| Requested Theme Version | e.g. `1.0.1` |
| Request Status | `Pending` / `Approved` / `Rejected` |
| Decision Date | Set on approve/reject |
| Decision Time | Set on approve/reject |
| Decision By | Admin email (from config) |

### Hidden sheet: `_Auth` (auto-created)
Stores token hashes/expiry/used marker. **Do not make public.**

## 2) Apps Script setup
1. Go to https://script.google.com and create a new project (or create script bound to the Sheet).
2. Copy `apps-script/Code.gs` into `Code.gs`.
3. In Project Settings > Script properties, add:
   - `ADMIN_EMAIL` = developer/admin email to receive requests (required)
   - `SENDER_NAME` = `FOT Engineering Theme` (optional)
   - `APP_BASE_URL` = deployed web app URL ending with `/exec` (required after deploy)
   - `TOKEN_SECRET` = long random secret string (required; keep private)
   - `SHEET_ID` = spreadsheet ID (optional if script is bound to the sheet)
   - `DRIVE_URL_1_0_1` = real Google Drive download URL for version 1.0.1 (required before approval)
   - `ALLOWED_VERSIONS` = `1.0.1` (optional, comma-separated)

   **Do not hardcode these in source. Do not commit real secrets/URLs.**

4. Run `setupSpreadsheet()` once (authorise when prompted). This creates headers/sheets.
5. Deploy:
   - Deploy > New deployment > Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone** (needed for form POST and email action links)
   - Deploy and copy the Web app URL (`.../exec`).
6. Paste the Web app URL into Script Property `APP_BASE_URL`.
7. If code changes, create a **new deployment version** (or update deployment) so `/exec` serves latest code.

## 3) Website integration
Configure the frontend endpoint (public web-app URL, not a secret):
- Set `VITE_DOWNLOAD_REQUEST_ENDPOINT` in environment (Netlify env var) to the Apps Script `/exec` URL,
  **or** set `DOWNLOAD_REQUEST_ENDPOINT` in `src/config/downloadRequest.ts`.

After configuration, the form POSTs to Apps Script and shows:
> "Your download request has been submitted successfully. Your request is now under review. You will receive an email once the developer reviews your request."

If not configured / request fails, it shows an honest error and does not claim success.

## 4) Security notes / behaviour
- Server-side validation in Apps Script (required fields, email format, version allowlist, consent).
- Honeypot field (`botField`) ignored server-side.
- LockService prevents conflicting spreadsheet writes.
- Duplicate protection: same email+version+Pending within 30 minutes returns success without duplicate row/email.
- Action links contain request ID + random token; token hash is stored (not raw token).
- GET action link shows confirmation page only; **POST confirmation** performs the action.
- Single-use: token marked used after decision; links cannot be reused.
- Pending-only: cannot approve/reject already decided requests.
- Approval requires configured valid Drive URL for that version; otherwise request remains Pending with error page.
- HTML escaping used in email/page output.
- No Drive URL / sheet ID / secrets exposed in frontend.
- Rate limiting: Apps Script quotas apply; add reCAPTCHA/Cloudflare Turnstile if stronger public rate limiting is needed (not added because no keys provided).

## 5) Google Drive link management
Per version, set Script Property:
- `DRIVE_URL_1_0_1` = (manual Google Drive URL for v1.0.1)
- `DRIVE_URL_1_1_0` = (manual Google Drive URL for v1.1.0)

For future versions use same pattern:
- `DRIVE_URL_1_1_0` etc. and add to `ALLOWED_VERSIONS`.

## 6) Testing report (this environment)
| Test | Status | Notes |
|---|---|---|
| Submit valid request | NOT TESTED | Requires deployed Apps Script + configured endpoint |
| New spreadsheet row created | NOT TESTED | Requires live Google Sheet + deployment |
| Sri Lanka date/time stored | NOT TESTED | Code uses `Asia/Colombo`; verify after deploy |
| Developer notification email received | NOT TESTED | Requires MailApp quota/permissions + real admin email |
| Approve button works (confirm + POST) | NOT TESTED | Requires deployed web app |
| Reject button works (confirm + POST) | NOT TESTED | Requires deployed web app |
| Requester approval email + correct Drive link | NOT TESTED | Requires configured `DRIVE_URL_1_0_1` |
| Requester rejection email | NOT TESTED | Requires deployed web app |
| Spreadsheet status updates | NOT TESTED | Requires live test |
| Reuse approval/rejection link | NOT TESTED (logic implemented) | Code checks token used/expiry/status |
| Approve already rejected / reject already approved | NOT TESTED (logic implemented) | Code enforces Pending-only |
| Invalid request / missing config / email failure | NOT TESTED (logic implemented) | Server-side validation + error responses |
| Private links/credentials not exposed publicly | PASS (code review) | No Drive URL/secret in frontend source; endpoint URL is only configurable public web-app URL |
| Frontend build | PASS | `npm run build` succeeds locally |

## 7) Manual configuration checklist (developer)
- [ ] Create Google Sheet / Apps Script project
- [ ] Set Script Properties (`ADMIN_EMAIL`, `TOKEN_SECRET`, `APP_BASE_URL`, `DRIVE_URL_1_0_1`, optional `SHEET_ID`)
- [ ] Run `setupSpreadsheet()` once
- [ ] Deploy Web App (Execute as Me, Anyone)
- [ ] Update `APP_BASE_URL` to final `/exec` URL
- [ ] Set `VITE_DOWNLOAD_REQUEST_ENDPOINT` in Netlify/site env
- [ ] Submit real test request and confirm row + admin email
- [ ] Test approve and reject flows with real mailbox
- [ ] Confirm Drive link is correct version and only sent after approval
