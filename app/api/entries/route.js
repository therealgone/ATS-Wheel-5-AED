import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseCSV, toEntries } from '../../../lib/csv';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET /api/entries → paid raffle entries from the Google Sheet CSV (SHEET_CSV_URL).
export async function GET() {
  const url = process.env.SHEET_CSV_URL;
  const headers = { 'Cache-Control': 'no-store' };

  try {
    let csv, source;
    if (url) {
      const r = await fetch(url, { redirect: 'follow', cache: 'no-store' });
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
