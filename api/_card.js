// Draws the 1200 x 630 TypeBound result card (SVG) and turns it into a PNG.
// Every number comes from the database result; nothing here can be changed through the URL.
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');
const { MARK, WORDMARK } = require('./_assets');
const { esc } = require('./_lib');

const FONT_DIR = path.join(__dirname, '_fonts');
const FONT_FILES = [
  'SpaceGrotesk_700Bold.ttf', 'SpaceGrotesk_500Medium.ttf',
  'JetBrainsMono_800ExtraBold.ttf', 'JetBrainsMono_700Bold.ttf', 'JetBrainsMono_500Medium.ttf',
].map((f) => path.join(FONT_DIR, f));

const DISPLAY = "'Space Grotesk', sans-serif";
const MONO = "'JetBrains Mono', monospace";

function dateLabel(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).toUpperCase();
}

function cardSvg(r, host) {
  const name = esc(r.username);
  const nameSize = r.username.length <= 9 ? 66 : r.username.length <= 12 ? 56 : 46;
  const wpm = String(r.wpm);
  const wpmSize = wpm.length <= 2 ? 250 : 215;
  const lvlText = 'LEVEL ' + r.level;
  const lvlW = Math.round(60 + lvlText.length * 14.6);
  const pbText = 'PERSONAL BEST';
  const pbW = Math.round(96 + pbText.length * 12.4);
  const date = dateLabel(r.achievedAt);
  const cx = 830; // centre of the WPM panel

  const pb = r.personalBest ? `
    <g transform="translate(64,352)">
      <rect width="${pbW}" height="50" rx="25" fill="url(#g)"/>
      <path transform="translate(24,12) scale(1.1)" d="M12 1.5l3.1 6.6 7.1.8-5.3 4.9 1.5 7.1L12 17.2 5.6 20.9l1.5-7.1L1.8 8.9l7.1-.8z" fill="#0B0D17"/>
      <text x="${64 + (pbW - 64) / 2 - 4}" y="33" text-anchor="middle" font-family="${MONO}" font-weight="800" font-size="20" letter-spacing="2" fill="#0B0D17">${pbText}</text>
    </g>` : '';

  const stat = (x, value, label) => `
    <text x="${x}" y="522" text-anchor="middle" font-family="${MONO}" font-weight="800" font-size="50" fill="#F1F5F9">${esc(value)}</text>
    <text x="${x}" y="553" text-anchor="middle" font-family="${MONO}" font-weight="500" font-size="15" letter-spacing="5" fill="#94A3B8">${label}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#38BDF8"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient>
    <linearGradient id="gn" gradientUnits="userSpaceOnUse" x1="610" y1="150" x2="1060" y2="420"><stop offset="0" stop-color="#7DD3FC"/><stop offset="0.5" stop-color="#60A5FA"/><stop offset="1" stop-color="#A78BFA"/></linearGradient>
    <linearGradient id="line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#38BDF8" stop-opacity="0"/><stop offset="0.5" stop-color="#8B5CF6" stop-opacity="0.6"/><stop offset="1" stop-color="#38BDF8" stop-opacity="0"/></linearGradient>
    <linearGradient id="vline" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8B5CF6" stop-opacity="0"/><stop offset="0.5" stop-color="#8B5CF6" stop-opacity="0.45"/><stop offset="1" stop-color="#8B5CF6" stop-opacity="0"/></linearGradient>
    <radialGradient id="glowB" cx="0.1" cy="0.05" r="0.75"><stop offset="0" stop-color="#38BDF8" stop-opacity="0.26"/><stop offset="1" stop-color="#38BDF8" stop-opacity="0"/></radialGradient>
    <radialGradient id="glowV" cx="0.92" cy="1" r="0.85"><stop offset="0" stop-color="#8B5CF6" stop-opacity="0.38"/><stop offset="1" stop-color="#8B5CF6" stop-opacity="0"/></radialGradient>
    <pattern id="stripes" width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="1.6" height="46" fill="#8B5CF6" opacity="0.10"/></pattern>
    <filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26"/></filter>
  </defs>

  <rect width="1200" height="630" fill="#0B0D17"/>
  <rect width="1200" height="630" fill="url(#glowB)"/>
  <rect width="1200" height="630" fill="url(#glowV)"/>
  <rect width="1200" height="630" fill="url(#stripes)"/>
  <image x="700" y="120" width="480" height="436" opacity="0.045" xlink:href="data:image/png;base64,${MARK}"/>
  <rect x="14" y="14" width="1172" height="602" rx="26" fill="none" stroke="url(#g)" stroke-width="2" opacity="0.65"/>

  <!-- brand + mode -->
  <image x="64" y="34" width="71" height="64" xlink:href="data:image/png;base64,${MARK}"/>
  <image x="150" y="52" width="221" height="30" xlink:href="data:image/png;base64,${WORDMARK}"/>
  <g transform="translate(940,48)">
    <rect width="196" height="46" rx="23" fill="#8B5CF6" fill-opacity="0.14" stroke="#8B5CF6" stroke-opacity="0.55" stroke-width="1.5"/>
    <text x="98" y="30" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="17" letter-spacing="4" fill="#A78BFA">SOLO RANK</text>
  </g>

  <!-- player -->
  <text x="64" y="184" font-family="${MONO}" font-weight="500" font-size="17" letter-spacing="6" fill="#94A3B8">PLAYER</text>
  <text x="64" y="${184 + nameSize + 8}" font-family="${DISPLAY}" font-weight="700" font-size="${nameSize}" fill="#F1F5F9">${name}</text>
  <g transform="translate(64,${184 + nameSize + 38})">
    <rect width="${lvlW}" height="48" rx="24" fill="#38BDF8" fill-opacity="0.10" stroke="#38BDF8" stroke-opacity="0.6" stroke-width="1.5"/>
    <text x="${lvlW / 2}" y="32" text-anchor="middle" font-family="${MONO}" font-weight="800" font-size="24" letter-spacing="2" fill="#38BDF8">${lvlText}</text>
  </g>
  ${pb}
  <text x="64" y="448" font-family="${MONO}" font-weight="500" font-size="16" letter-spacing="4" fill="#94A3B8">${r.duration} SECOND TEST${date ? '  \u00b7  ' + date : ''}</text>

  <rect x="519" y="150" width="2" height="300" fill="url(#vline)"/>

  <!-- the big number -->
  <text x="${cx}" y="${wpm.length <= 2 ? 372 : 362}" text-anchor="middle" font-family="${MONO}" font-weight="800" font-size="${wpmSize}" letter-spacing="-8" fill="#8B5CF6" opacity="0.55" filter="url(#blur)">${wpm}</text>
  <text x="${cx}" y="${wpm.length <= 2 ? 372 : 362}" text-anchor="middle" font-family="${MONO}" font-weight="800" font-size="${wpmSize}" letter-spacing="-8" fill="url(#gn)">${wpm}</text>
  <text x="${cx}" y="424" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="22" letter-spacing="9" fill="#94A3B8">WORDS PER MINUTE</text>

  <!-- supporting stats -->
  <rect x="64" y="470" width="1072" height="1.5" fill="url(#line)"/>
  ${stat(300, r.accuracy + '%', 'ACCURACY')}
  ${stat(600, String(r.errors), 'ERRORS')}
  ${stat(900, r.duration + 's', 'TEST LENGTH')}
  <rect x="450" y="492" width="1.5" height="66" fill="#2B3150"/>
  <rect x="750" y="492" width="1.5" height="66" fill="#2B3150"/>

  <!-- footer -->
  <text x="64" y="601" font-family="${MONO}" font-weight="500" font-size="15" letter-spacing="6" fill="#A78BFA">YOUR SKILL. YOUR CLIMB.</text>
  <text x="1136" y="601" text-anchor="end" font-family="${MONO}" font-weight="500" font-size="16" letter-spacing="1" fill="#94A3B8">${esc(host)}</text>
</svg>`;
}

function renderCardPng(result, host) {
  const resvg = new Resvg(cardSvg(result, host), {
    fitTo: { mode: 'width', value: 1200 },
    font: { fontFiles: FONT_FILES, loadSystemFonts: false, defaultFontFamily: 'Space Grotesk' },
  });
  return resvg.render().asPng();
}

module.exports = { cardSvg, renderCardPng };
