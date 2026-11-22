// Shared helpers for the result page and the result image.
// The public Supabase URL + key are the same values already in auth.js (they are meant to be public).
// Set SUPABASE_URL / SUPABASE_ANON_KEY / SITE_URL as Vercel environment variables to override them.
const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://pseqjkghosqncbxwjpnm.supabase.co').replace(/\/$/, '');
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_ef6wIq9X_xKDYh8Mviw4tA_jv3apKdX';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function esc(v) {
  return String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// The id comes from the URL; nothing else in the URL is ever used.
function readId(req) {
  const q = new URL(req.url, 'http://x').searchParams.get('id') || '';
  return UUID_RE.test(q) ? q.toLowerCase() : null;
}

// Where the site lives (used to build absolute links for crawlers). Never trusts odd host values.
function siteOrigin(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (!/^[a-z0-9.-]+(:\d{2,5})?$/i.test(host)) return 'https://typebound.vercel.app';
  const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(host);
  const proto = local ? String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim() : 'https';
  return proto + '://' + host;
}

// Looks the result up through the database's public_result() function, which returns ONLY the fields
// that are meant to be public (username, level and that one run's stats) and nothing for private players.
// Resolves to the clean result, or null when it doesn't exist / the player turned sharing off.
async function fetchResult(id) {
  const res = await fetch(SUPABASE_URL + '/rest/v1/rpc/public_result', {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_share_id: id }),
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error('lookup failed: ' + res.status);
  const d = await res.json();
  if (!d || typeof d !== 'object') return null;
  const num = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v) || 0)));
  const dur = Number(d.duration);
  return {
    username: String(d.username || 'Player').replace(/[^A-Za-z0-9_]/g, '').slice(0, 16) || 'Player',
    level: num(d.level, 1, 300),
    wpm: num(d.wpm, 0, 999),
    accuracy: num(d.accuracy, 0, 100),
    errors: num(d.errors, 0, 9999),
    duration: [15, 30, 60].includes(dur) ? dur : 60,
    personalBest: d.personal_best === true,
    achievedAt: d.achieved_at ? String(d.achieved_at) : null,
  };
}

function send(res, status, type, body, cache) {
  res.statusCode = status;
  res.setHeader('Content-Type', type);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', cache);
  res.end(body);
}

module.exports = { esc, readId, siteOrigin, fetchResult, send };
