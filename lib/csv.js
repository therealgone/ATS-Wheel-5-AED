import { createHash } from 'node:crypto';

// Small CSV parser (handles quotes, commas and line breaks inside quoted cells).
export function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}

const PAID_VALUES = new Set(['true', 'yes', 'y', '1', 'paid', '✓', '✔', 'x']);

// Last 4 digits only, so full phone numbers never reach the browser.
function maskPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 4 ? `•••• ${digits.slice(-4)}` : '';
}

/**
 * Turn the response sheet into raffle entries.
 * Columns are found by header name (case-insensitive): Full name, Mobile number,
 * Entry ID (optional) and Paid. Only rows with Paid ticked are returned.
 */
export function toEntries(rows) {
  if (rows.length < 1) throw new Error('The sheet is empty');
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (...keys) => head.findIndex((h) => keys.some((k) => h.includes(k)));
  const iName = col('full name', 'name');
  const iPhone = col('mobile', 'phone', 'whatsapp');
  const iId = col('entry id', 'ticket');
  const iPaid = head.findIndex((h) => h === 'paid' || h.startsWith('paid'));

  if (iName < 0) throw new Error('No "Full name" column in the sheet');
  if (iPaid < 0) throw new Error('No "Paid" column in the sheet');

  const get = (r, i) => (i >= 0 && r[i] ? r[i].trim() : '');
  const total = rows.length - 1;

  const entries = rows.slice(1)
    .map((r, n) => {
      const phone = get(r, iPhone);
      const name = get(r, iName);
      return {
        id: get(r, iId) || `R${String(n + 1).padStart(3, '0')}`,
        name,
        phone: maskPhone(phone),
        // Same person (same mobile number) can hold several entries but win only once.
        // Hashed, so the full number never leaves the server.
        person: createHash('sha256').update(phone.replace(/\D/g, '').slice(-9) || name.toLowerCase()).digest('hex').slice(0, 16),
        paid: PAID_VALUES.has(get(r, iPaid).toLowerCase()),
      };
    })
    .filter((e) => e.name && e.paid)
    .map(({ paid, ...e }) => e);

  return { entries, total };
}
