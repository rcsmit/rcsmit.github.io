// version = "20261215-131629"
// citymap sheet proxy for AWS Lambda (Node.js 22.x or newer, function URL).
// Reads tabs of a PRIVATE Google Sheet with a service account and returns them as CSV,
// so citymap.js can use it with sheet.proxy. Manual: citymap/aws-lambda-guide.html
//
// Environment variables (Lambda > Configuration > Environment variables):
//   GOOGLE_SA_EMAIL   service account e-mail (…@….iam.gserviceaccount.com)
//   GOOGLE_SA_KEY     "private_key" value from the JSON key file (with \n or with real line breaks)
//   SHEET_ID          id of the Google Sheet
//   ALLOWED_TABS      tabs that may be read, comma separated, for example: M_ROME,L_ROME,M_BERLIN,L_BERLIN
//   ALLOWED_ORIGINS   sites that may use the proxy, comma separated, for example: https://rcsmit.github.io
//   HIDE_COLUMNS      (optional) column headers that are never sent, comma separated, for example: notes,phone
//   CACHE_SECONDS     (optional) cache time in seconds, default 300

import { createSign } from 'node:crypto';

const list = v => String(v || '').split(',').map(s => s.trim()).filter(Boolean);

const CACHE_SECONDS   = Number(process.env.CACHE_SECONDS) > 0 ? Number(process.env.CACHE_SECONDS) : 300;
const ALLOWED_TABS    = list(process.env.ALLOWED_TABS);
const ALLOWED_ORIGINS = list(process.env.ALLOWED_ORIGINS);
const HIDE_COLUMNS    = list(process.env.HIDE_COLUMNS).map(s => s.toLowerCase());

// Kept between calls while the Lambda instance stays warm.
let tokenCache = { token: '', exp: 0 };
const csvCache = new Map();   // tab -> { csv, exp }

export const handler = async (event) => {
  const headers = lower(event.headers);
  const method  = (event.requestContext && event.requestContext.http && event.requestContext.http.method) || 'GET';
  const origin  = headers.origin || '';
  const referer = headers.referer || '';
  const allowed = isAllowedSite(origin, referer);

  if (method === 'OPTIONS') return reply(204, '', origin, allowed);
  if (method !== 'GET')     return reply(405, 'Method not allowed', origin, allowed);
  if (!allowed)             return reply(403, 'Forbidden: this site may not use the proxy', origin, allowed);

  const tab = ((event.queryStringParameters || {}).tab || '').trim();
  if (!tab)                         return reply(400, 'Missing ?tab=', origin, allowed);
  if (!ALLOWED_TABS.includes(tab))  return reply(403, `Tab "${tab}" is not in ALLOWED_TABS`, origin, allowed);

  try {
    const now = Date.now();
    const hit = csvCache.get(tab);
    if (hit && hit.exp > now) return reply(200, hit.csv, origin, allowed, true);
    const rows = await readTab(tab);
    const csv  = toCsv(dropColumns(rows));
    csvCache.set(tab, { csv, exp: now + CACHE_SECONDS * 1000 });
    return reply(200, csv, origin, allowed, true);
  } catch (err) {
    console.error(err);
    return reply(500, 'Error: ' + err.message, origin, allowed);
  }
};

// ── Access check ────────────────────────────────────────────────────────────
// Browsers send Origin (fetch from another site) or at least Referer. Tools such as curl
// can fake these headers, so this check stops other web sites, not a determined person.
function isAllowedSite(origin, referer) {
  if (ALLOWED_ORIGINS.includes('*')) return true;
  if (origin) return ALLOWED_ORIGINS.includes(origin);
  if (referer) return ALLOWED_ORIGINS.some(o => referer === o || referer.startsWith(o + '/'));
  return false;
}

function reply(status, body, origin, allowed, cache = false) {
  const h = {
    'Content-Type': status === 200 ? 'text/csv; charset=utf-8' : 'text/plain; charset=utf-8',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Vary': 'Origin',
    'Cache-Control': cache ? `public, max-age=${CACHE_SECONDS}` : 'no-store',
  };
  if (allowed && origin) h['Access-Control-Allow-Origin'] = origin;
  return { statusCode: status, headers: h, body };
}

function lower(obj) {
  const out = {};
  Object.keys(obj || {}).forEach(k => { out[k.toLowerCase()] = obj[k]; });
  return out;
}

// ── Google Sheets ───────────────────────────────────────────────────────────
async function readTab(tab) {
  const sheetId = process.env.SHEET_ID;
  if (!sheetId) throw new Error('Missing environment variable SHEET_ID');
  const token = await accessToken();
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/` +
              `${encodeURIComponent(`'${tab.replace(/'/g, "''")}'`)}?valueRenderOption=FORMATTED_VALUE`;
  const res = await fetch(url, { headers: { Authorization: 'Bearer ' + token } });
  if (!res.ok) throw new Error(`Sheets API ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return data.values || [];
}

function dropColumns(rows) {
  if (!rows.length || !HIDE_COLUMNS.length) return rows;
  const keep = rows[0].map((h, i) => HIDE_COLUMNS.includes(String(h).trim().toLowerCase()) ? -1 : i).filter(i => i >= 0);
  return rows.map(r => keep.map(i => r[i]));
}

function toCsv(rows) {
  const width = rows.reduce((m, r) => Math.max(m, r.length), 0);
  return rows.map(r => {
    const cells = [];
    for (let i = 0; i < width; i++) {
      const v = r[i] == null ? '' : String(r[i]);
      cells.push('"' + v.replace(/"/g, '""') + '"');
    }
    return cells.join(',');
  }).join('\n');
}

async function accessToken() {
  const now = Math.floor(Date.now() / 1000);
  if (tokenCache.token && tokenCache.exp - 60 > now) return tokenCache.token;
  const email = process.env.GOOGLE_SA_EMAIL;
  const key   = String(process.env.GOOGLE_SA_KEY || '').replace(/\\n/g, '\n').trim();
  if (!email || !key) throw new Error('Missing environment variable GOOGLE_SA_EMAIL or GOOGLE_SA_KEY');
  const b64u = v => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');
  const head  = b64u({ alg: 'RS256', typ: 'JWT' });
  const claim = b64u({
    iss: email,
    scope: 'https://www.googleapis.com/auth/spreadsheets.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now, exp: now + 3600,
  });
  const signer = createSign('RSA-SHA256');
  signer.update(head + '.' + claim);
  const jwt = head + '.' + claim + '.' + signer.sign(key).toString('base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  });
  const json = await res.json();
  if (!json.access_token) throw new Error('Token error: ' + JSON.stringify(json).slice(0, 200));
  tokenCache = { token: json.access_token, exp: now + (json.expires_in || 3600) };
  return tokenCache.token;
}
