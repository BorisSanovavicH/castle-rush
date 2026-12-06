// Draws the 1200 x 630 TypeBound result card (SVG) and turns it into a PNG.
// Every number comes from the database result; nothing here can be changed through the URL.
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');
const { esc } = require('./_lib');

const FONT_DIR = path.join(__dirname, '_fonts');
const FONT_FILES = [
  'SpaceGrotesk_700Bold.ttf', 'SpaceGrotesk_500Medium.ttf',
  'JetBrainsMono_800ExtraBold.ttf', 'JetBrainsMono_700Bold.ttf', 'JetBrainsMono_500Medium.ttf',
].map((f) => path.join(FONT_DIR, f));

// the site's light palette
const PAGE = '#F2F3F6', CARD = '#E8EAEF', BORDER = '#D3D7E0', NAVY = '#1E2A44', TEXT2 = '#4A5671';
const ACCENT = '#5F50B2', LAV = '#B9AEE6', SOFT = '#E6E2F6';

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

  // the TypeBound monogram, drawn from shapes (same geometry as the site logo)
  const mark = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size / 64})">
    <rect width="64" height="64" rx="15" fill="${LAV}"/>
    <g fill="none" stroke="${NAVY}" stroke-width="5.5" transform="translate(-0.7 0)">
      <path d="M9 18.75H31M20 16V48"/>
      <path d="M38.75 16V48M38.75 18.75H46a6.625 6.625 0 0 1 0 13.25H38.75M38.75 32H47a6.625 6.625 0 0 1 0 13.25H38.75"/>
    </g></g>`;

  const pb = r.personalBest ? `
    <g transform="translate(64,352)">
      <rect width="${pbW}" height="50" rx="25" fill="${LAV}"/>
      <path transform="translate(24,12) scale(1.1)" d="M12 1.5l3.1 6.6 7.1.8-5.3 4.9 1.5 7.1L12 17.2 5.6 20.9l1.5-7.1L1.8 8.9l7.1-.8z" fill="${NAVY}"/>
      <text x="${64 + (pbW - 64) / 2 - 4}" y="33" text-anchor="middle" font-family="${MONO}" font-weight="800" font-size="20" letter-spacing="2" fill="${NAVY}">${pbText}</text>
    </g>` : '';

  const stat = (x, value, label) => `
    <text x="${x}" y="522" text-anchor="middle" font-family="${MONO}" font-weight="800" font-size="50" fill="${NAVY}">${esc(value)}</text>
    <text x="${x}" y="553" text-anchor="middle" font-family="${MONO}" font-weight="500" font-size="15" letter-spacing="5" fill="${TEXT2}">${label}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${PAGE}"/>
  <rect x="24" y="24" width="1152" height="582" rx="28" fill="${CARD}" stroke="${BORDER}" stroke-width="2"/>

  <!-- brand + mode -->
  ${mark(64, 50, 56)}
  <text x="132" y="92" font-family="${DISPLAY}" font-weight="700" font-size="40" letter-spacing="-0.8"><tspan fill="${NAVY}">Type</tspan><tspan fill="${ACCENT}">Bound</tspan></text>
  <g transform="translate(940,52)">
    <rect width="196" height="46" rx="23" fill="${SOFT}" stroke="${ACCENT}" stroke-opacity="0.35" stroke-width="1.5"/>
    <text x="98" y="30" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="17" letter-spacing="4" fill="${ACCENT}">SOLO RANK</text>
  </g>

  <!-- player -->
  <text x="64" y="184" font-family="${MONO}" font-weight="500" font-size="17" letter-spacing="6" fill="${TEXT2}">PLAYER</text>
  <text x="64" y="${184 + nameSize + 8}" font-family="${DISPLAY}" font-weight="700" font-size="${nameSize}" fill="${NAVY}">${name}</text>
  <g transform="translate(64,${184 + nameSize + 38})">
    <rect width="${lvlW}" height="48" rx="24" fill="${SOFT}" stroke="${ACCENT}" stroke-opacity="0.4" stroke-width="1.5"/>
    <text x="${lvlW / 2}" y="32" text-anchor="middle" font-family="${MONO}" font-weight="800" font-size="24" letter-spacing="2" fill="${ACCENT}">${lvlText}</text>
  </g>
  ${pb}
  <text x="64" y="448" font-family="${MONO}" font-weight="500" font-size="16" letter-spacing="4" fill="${TEXT2}">${r.duration} SECOND TEST${date ? '  \u00b7  ' + date : ''}</text>

  <rect x="519" y="150" width="2" height="300" fill="${BORDER}"/>

  <!-- the big number -->
  <text x="${cx}" y="${wpm.length <= 2 ? 372 : 362}" text-anchor="middle" font-family="${MONO}" font-weight="800" font-size="${wpmSize}" letter-spacing="-8" fill="${ACCENT}">${wpm}</text>
  <text x="${cx}" y="424" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="22" letter-spacing="9" fill="${TEXT2}">WORDS PER MINUTE</text>

  <!-- supporting stats -->
  <rect x="64" y="470" width="1072" height="1.5" fill="${BORDER}"/>
  ${stat(300, r.accuracy + '%', 'ACCURACY')}
  ${stat(600, String(r.errors), 'ERRORS')}
  ${stat(900, r.duration + 's', 'TEST LENGTH')}
  <rect x="450" y="492" width="1.5" height="66" fill="${BORDER}"/>
  <rect x="750" y="492" width="1.5" height="66" fill="${BORDER}"/>

  <!-- footer -->
  <text x="64" y="590" font-family="${MONO}" font-weight="500" font-size="15" letter-spacing="6" fill="${ACCENT}">YOUR SKILL. YOUR CLIMB.</text>
  <text x="1136" y="590" text-anchor="end" font-family="${MONO}" font-weight="500" font-size="16" letter-spacing="1" fill="${TEXT2}">${esc(host)}</text>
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
