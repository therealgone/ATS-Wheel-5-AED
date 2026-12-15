# ATS Wheel 2 – Lucky Draw Raffle (Top 3 winners)

Google Form → response Google Sheet (with an admin **Paid** checkbox) → CSV → this Next.js app.
Only rows with **Paid** ticked go on the wheel.

- Spin 1 = 🥉 3rd prize, spin 2 = 🥈 2nd prize, spin 3 = 🥇 1st prize. Then the wheel stops.
- A winner is removed from the wheel with all their entries (matched by mobile number), so nobody wins twice.
- Winners are kept in the browser (localStorage), so a page refresh doesn't lose them. **Reset winners** clears them.
- Phone numbers are masked (last 4 digits) before they reach the browser.

## Sheet columns

Found by header name, so order doesn't matter:

| Column | Required | Notes |
|---|---|---|
| `Full name` | yes | shown on the wheel |
| `Mobile number` | recommended | used to stop the same person winning twice |
| `Entry ID` | no | e.g. R001; made up from the row number if missing |
| `Paid` | yes | checkbox; TRUE = in the draw |

## Environment variables

Copy `.env.example` to `.env.local` (local) and add the same values in Vercel → Settings → Environment Variables:

- `SHEET_CSV_URL` – `https://docs.google.com/spreadsheets/d/<SHEET_ID>/export?format=csv&gid=<TAB_GID>`
- `NEXT_PUBLIC_FORM_URL` – the registration form link (optional)

Redeploy after changing a variable.

## Local

```
npm install
npm run dev      # http://localhost:3000 (uses sample-data/sample.csv if SHEET_CSV_URL is empty)
npm run build
npm start
```

## Deploy on Vercel

Push to GitHub, import in Vercel (Next.js is detected), add the env variables, deploy.
