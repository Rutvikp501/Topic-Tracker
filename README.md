# Topic Tracker

On every scheduled run, this project picks **exactly one topic it hasn't covered yet** from a
source Excel file, writes it out as its own JSON file, and remembers it so it's never picked
again — until every topic has been covered.

## How it works

```
Timer / cron trigger
        │
        ▼
Is the Excel file present locally?
   ├─ Yes → use it directly
   └─ No  → download it once from the cloud (e.g. Google Drive) and cache it locally
        │
        ▼
Read all rows: Type | Topic | Description
        │
        ▼
Check state/state.json for already-processed (type, topic) pairs
        │
        ▼
Pick the FIRST row not yet processed
        │
        ▼
Write output/<type>-<topic>.json   +   mark it processed in state/state.json
```

Only one topic is ever generated per run — the rest just sit in the Excel file waiting for
future runs to reach them.

## The source Excel file

Needs a header row with these columns (case-insensitive, any column order):

| Type        | Topic                  | Description                                              |
|-------------|------------------------|------------------------------------------------------------|
| Programming | Closures in JavaScript | How closures capture variables from their surrounding scope |
| Programming | Event Loop             | How Node.js handles async operations under the hood        |
| Databases   | Indexing Basics        | Why indexes speed up reads and slow down writes             |

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in your paths.
3. Put your real Excel file at the path set in `LOCAL_EXCEL_PATH` (default: `data/topics.xlsx`).
   - If it's there, the cloud step is never even attempted.
   - If it's missing, the script downloads it from `DRIVE_DOWNLOAD_URL` and caches it locally
     for next time.
4. Run once manually to confirm it works:
   ```
   npm start
   ```
5. Check `output/` for the new JSON file and `state/state.json` for the updated tracking list.

## Getting a Google Drive direct-download URL

The simplest option (no service account needed):
1. Upload your `.xlsx` file to Google Drive.
2. Right-click it → **Share** → set to "Anyone with the link" (Viewer).
3. Copy the file ID out of the share link (the long string between `/d/` and `/view`).
4. Your download URL is:
   ```
   https://drive.google.com/uc?export=download&id=YOUR_FILE_ID
   ```
5. Put that in `DRIVE_DOWNLOAD_URL` in your `.env` (or as a GitHub Actions secret — see below).

> Note: this simple method works well for smaller files. If Google's virus-scan
> interstitial ever gets in the way for a larger file, switch to the Google Drive API with a
> service account instead — happy to add that version if you hit that wall.

## Running on a schedule

**Option A — GitHub Actions (recommended, no server needed):**
Already set up in `.github/workflows/cron.yml`, running daily at 06:00 UTC.
Set these in your repo under **Settings → Secrets and variables → Actions**:
- `DRIVE_DOWNLOAD_URL` (secret) — only needed if you want the repo to fetch the source file
  itself rather than committing it directly.
- `LOCAL_EXCEL_PATH`, `OUTPUT_DIR`, `STATE_FILE`, `RESET_ON_COMPLETE` (variables, optional —
  defaults from `.env.example` are used if you skip these).

If you'd rather just commit `data/topics.xlsx` straight into the repo instead of pulling it
from Drive, that works too — the script always prefers the local file first.

**Option B — your own machine/server (using `node-cron`):**
```js
// standalone-scheduler.js
const cron = require('node-cron');
const { exec } = require('child_process');

cron.schedule('0 6 * * *', () => {
  exec('node src/index.js', (err, stdout, stderr) => {
    if (stdout) console.log(stdout);
    if (stderr) console.error(stderr);
  });
});
```
Run it with `node standalone-scheduler.js` and keep the process alive (e.g. via `pm2`).

## Starting over once everything is covered

By default, once every topic has a JSON file, subsequent runs just log that there's nothing
left and exit cleanly. Set `RESET_ON_COMPLETE=true` in `.env` if you'd rather it loop back to
the top of the list and start again.

You can also manually reset progress at any time:
```
npm run reset-state
```
