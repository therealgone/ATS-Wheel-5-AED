import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseCSV, toEntries } from '../../../lib/csv';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Accept any Google Sheet link (/edit, /view, with #gid=…) and turn it into the CSV export link.
function toCsvUrl(raw) {
  const url = raw.trim().replace(/^["']|["']$/g, '');
  const m = url.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (!m || /\/d\/e\//.test(url)) return url;   // not a sheet link, or a "publish to web" link: use as is
  const gid = url.match(/[#&?]gid=(\d+)/);
  return `https://docs.google.com/spreadsheets/d/${m[1]}/export?format=csv${gid ? `&gid=${gid[1]}` : ''}`;
}

// GET /api/entries → paid raffle entries from the Google Sheet CSV (SHEET_CSV_URL).
export async function GET() {
  const url = process.env.SHEET_CSV_URL ? toCsvUrl(process.env.SHEET_CSV_URL) : '';
  const headers = { 'Cache-Control': 'no-store' };

  try {
    let csv, source;
    if (url) {
      let r = await fetch(url, { redirect: 'follow', cache: 'no-store' });
      // Wrong tab number → fall back to the first tab.
      if (r.status === 400 && /&gid=/.test(url)) {
        r = await fetch(url.replace(/&gid=\d+/, ''), { redirect: 'follow', cache: 'no-store' });
      }
      if (!r.ok) throw new Error(`Google Sheets responded ${r.status}`);
      csv = await r.text();
      if (/^\s*<!doctype html|^\s*<html/i.test(csv)) {
        throw new Error('The sheet link returned a web page, not CSV. Check the link and sharing.');
      }
      source = 'Google Sheet';
    } else if (process.env.NODE_ENV !== 'production') {
      csv = await readFile(path.join(process.cwd(), 'sample-data', 'sample.csv'), 'utf8');
      source = 'Sample data (SHEET_CSV_URL not set)';
    } else {
      throw new Error('SHEET_CSV_URL is not set');
    }

    const { entries, total } = toEntries(parseCSV(csv));
    return Response.json({ entries, total, source }, { headers });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 502, headers });
  }
}
