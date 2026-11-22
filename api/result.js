// GET /result/{id}  ->  a public page for one saved result.
// It is rendered here on the server, so Facebook / X / Discord crawlers see the Open Graph tags
// in the HTML they download (they do not run JavaScript).
const { esc, readId, siteOrigin, fetchResult, send } = require('./_lib');

const FONTS = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700;800&display=swap';

const CSS = `
:root{--bg:#0B0D17;--bg2:#101426;--card:#171B30;--border:#2B3150;--blue:#38BDF8;--violet:#8B5CF6;--violet-hi:#A78BFA;--text:#F1F5F9;--text2:#94A3B8;
--ui:'Space Grotesk',system-ui,-apple-system,'Segoe UI',sans-serif;--mono:'JetBrains Mono',ui-monospace,Menlo,Consolas,monospace}
*{box-sizing:border-box;margin:0;padding:0}
body{min-height:100vh;background:var(--bg);color:var(--text);font-family:var(--ui);display:flex;flex-direction:column;align-items:center;padding:28px 18px 48px;
background-image:radial-gradient(900px 420px at 8% -8%,rgba(56,189,248,.08),transparent 70%),radial-gradient(900px 420px at 96% -6%,rgba(139,92,246,.12),transparent 70%);background-repeat:no-repeat}
a{color:inherit;text-decoration:none}
:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
.brand{display:flex;align-items:center;gap:10px;margin-bottom:26px}
.brand img.m{height:46px;width:auto}.brand img.w{height:21px;width:auto}
.card{width:100%;max-width:760px;background:var(--card);border:1px solid var(--border);border-radius:22px;padding:34px 36px 30px;text-align:center;
box-shadow:0 30px 70px -36px rgba(0,0,0,.8);background-image:radial-gradient(520px 220px at 90% 0%,rgba(139,92,246,.22),transparent 70%),radial-gradient(420px 200px at 0% 0%,rgba(56,189,248,.12),transparent 70%)}
.who{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap}
.av{width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#38BDF8,#8B5CF6);color:#0B0D17;font-weight:800;font-size:16px}
.name{font-size:28px;font-weight:700;letter-spacing:-.02em;overflow-wrap:anywhere}
.lvl{font-family:var(--mono);font-size:13px;font-weight:800;letter-spacing:.06em;color:var(--blue);border:1px solid rgba(56,189,248,.55);background:rgba(56,189,248,.1);border-radius:999px;padding:4px 12px}
.pb{display:inline-flex;align-items:center;gap:8px;margin-top:16px;font-family:var(--mono);font-size:13px;font-weight:800;letter-spacing:.1em;color:#0B0D17;background:linear-gradient(90deg,#38BDF8,#8B5CF6);border-radius:999px;padding:7px 16px}
.wpm{font-family:var(--mono);font-weight:800;font-size:clamp(96px,22vw,168px);line-height:1;letter-spacing:-.04em;margin-top:18px;background:linear-gradient(135deg,#7DD3FC,#60A5FA 50%,#A78BFA);-webkit-background-clip:text;background-clip:text;color:transparent}
.wl{font-family:var(--mono);font-size:13px;letter-spacing:.3em;color:var(--text2);margin-top:6px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:26px;padding-top:22px;border-top:1px solid var(--border)}
.stats b{display:block;font-family:var(--mono);font-size:28px;font-weight:800}
.stats span{display:block;font-family:var(--mono);font-size:11px;letter-spacing:.18em;color:var(--text2);margin-top:4px}
.meta{font-family:var(--mono);font-size:12px;letter-spacing:.14em;color:var(--text2);margin-top:20px;text-transform:uppercase}
.cta{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:26px}
.btn{display:inline-flex;align-items:center;justify-content:center;font-family:var(--ui);font-weight:700;font-size:16px;border-radius:12px;padding:14px 28px;border:1px solid var(--border);background:#1E2340;color:var(--text)}
.btn:hover{border-color:var(--violet)}
.btn.p{background:linear-gradient(90deg,#38BDF8,#8B5CF6);color:#0B0D17;border-color:transparent}
.tag{margin-top:26px;font-family:var(--mono);font-size:12px;letter-spacing:.3em;color:var(--violet-hi);text-transform:uppercase;text-align:center}
.note{max-width:520px;color:var(--text2);line-height:1.6;margin-top:10px}
h1.big{font-size:28px;letter-spacing:-.02em}
@media(max-width:520px){.card{padding:26px 18px 24px}.stats b{font-size:22px}.name{font-size:23px}}
`;

function shell({ title, description, canonical, image, imageAlt, body }) {
  const og = canonical ? `
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="TypeBound">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:secure_url" content="${esc(image)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(image)}">
<meta name="twitter:image:alt" content="${esc(imageAlt)}">` : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0B0D17">
<meta name="robots" content="noindex, nofollow">${og}
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${FONTS}" rel="stylesheet">
<style>${CSS}</style>
</head>
<body>
<a class="brand" href="/" aria-label="TypeBound home"><img class="m" src="/typebound-mark.png" alt="" width="51" height="46"><img class="w" src="/typebound-wordmark.png" alt="TypeBound" width="155" height="21"></a>
${body}
<p class="tag">Your Skill. Your Climb.</p>
</body>
</html>`;
}

function messagePage(heading, text) {
  return shell({
    title: 'TypeBound \u2014 ' + heading, description: text, canonical: null,
    body: `<main class="card"><h1 class="big">${esc(heading)}</h1><p class="note" style="margin-left:auto;margin-right:auto">${esc(text)}</p>
<div class="cta"><a class="btn p" href="/">Play TypeBound</a></div></main>`,
  });
}

module.exports = async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'text/plain', 'Method not allowed', 'no-store');
  const id = readId(req);
  const missing = () => send(res, 404, 'text/html; charset=utf-8',
    messagePage("This result isn't available", 'The link may be wrong, or the player has turned off sharing.'), 'public, s-maxage=60');
  if (!id) return missing();
  let r;
  try {
    r = await fetchResult(id);
  } catch (e) {
    return send(res, 503, 'text/html; charset=utf-8', messagePage("Couldn't load this result", 'Please try again in a moment.'), 'no-store');
  }
  if (!r) return missing();

  const origin = siteOrigin(req);
  const canonical = origin + '/result/' + id;
  const image = canonical + '/card.png';
  const title = r.personalBest
    ? `${r.username} set a personal best: ${r.wpm} WPM on TypeBound`
    : `${r.username} typed ${r.wpm} WPM on TypeBound`;
  const description = `${r.accuracy}% accuracy \u00b7 ${r.errors} ${r.errors === 1 ? 'error' : 'errors'} \u00b7 ${r.duration}-second test \u00b7 Level ${r.level}. Your Skill. Your Climb. Can you beat it?`;
  const imageAlt = `TypeBound result card: ${r.username}, ${r.wpm} WPM, ${r.accuracy}% accuracy, ${r.errors} errors, ${r.duration}-second test`;
  const date = r.achievedAt && !isNaN(new Date(r.achievedAt))
    ? new Date(r.achievedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '';
  const initials = (r.username.slice(0, 2) || '?').toUpperCase();

  const body = `<main class="card" aria-label="Typing test result">
  <div class="who"><span class="av" aria-hidden="true">${esc(initials)}</span><span class="name">${esc(r.username)}</span><span class="lvl">LEVEL ${r.level}</span></div>
  ${r.personalBest ? '<div class="pb"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3.1 6.6 7.1.8-5.3 4.9 1.5 7.1L12 17.2 5.6 20.9l1.5-7.1L1.8 8.9l7.1-.8z" fill="#0B0D17"/></svg>PERSONAL BEST</div>' : ''}
  <div class="wpm" aria-label="${r.wpm} words per minute">${r.wpm}</div>
  <div class="wl">WORDS PER MINUTE</div>
  <div class="stats">
    <div><b>${r.accuracy}%</b><span>ACCURACY</span></div>
    <div><b>${r.errors}</b><span>ERRORS</span></div>
    <div><b>${r.duration}s</b><span>TEST LENGTH</span></div>
  </div>
  <div class="meta">Solo Rank \u00b7 ${r.duration} second test${date ? ' \u00b7 ' + esc(date) : ''}</div>
  <div class="cta"><a class="btn p" href="/">Play TypeBound</a><a class="btn" href="/leaderboard.html">View leaderboard</a></div>
</main>`;
  return send(res, 200, 'text/html; charset=utf-8', shell({ title, description, canonical, image, imageAlt, body }),
    'public, max-age=60, s-maxage=300, stale-while-revalidate=300');
};
