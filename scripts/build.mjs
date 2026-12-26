// Draws the profile's SVGs. No dependencies: Node 20+ (global fetch).
//
//   node scripts/build.mjs            live images (orbit header, star map, telemetry) into out/
//   node scripts/build.mjs --static   the images that never change into assets/
//
// The Action runs the first every hour and puts out/ on the `output` branch, so the main branch only
// holds hand-made commits. GITHUB_TOKEN (or GH_TOKEN) is needed for the contribution calendar.

import fs from 'node:fs';
import path from 'node:path';

const USER = 'keshav-const';
const TZ = 'Asia/Kolkata';
// repos never shown on the profile (the profile itself, and work not announced yet)
const HIDDEN = new Set([USER]);
const ACCENT = '#d4ff3a';
const BG = '#07080a';
const INK = '#e9e4d8';
const DIM = '#8a877f';
const LINE = '#2c2f35';
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const SANS = "'Space Grotesk', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const SERIF = "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif";
const DEMOS = [
  ['rasta', 'https://khoj-beta-five.vercel.app'],
  ['khoj api', 'https://khoj-ibli.onrender.com/swagger/'],
  ['concierge', 'https://qloo-taste-concierge-silk.vercel.app'],
  ['scriptsmith', 'https://scriptsmith-two.vercel.app'],
  ['viyat', 'https://viyat.vercel.app'],
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const svg = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${body}</svg>\n`;
// a tiny seeded random, so a redraw only changes what the data changed
const rnd = (i) => {
  const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return x - Math.floor(x);
};
const reduce = '@media (prefers-reduced-motion: reduce){*{animation:none!important}}';

// ---------- the orbit header ----------
function hero(now) {
  const W = 900, H = 500, cx = 520, cy = 320, tilt = -14;
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hourCycle: 'h23' }).format(now));
  const clock = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now);
  const phase = hour < 5 || hour >= 20 ? 'NIGHT' : hour < 7 ? 'DAWN' : hour < 17 ? 'DAY' : 'DUSK';
  const day = Math.floor((now - new Date(Date.UTC(now.getUTCFullYear(), 0, 0))) / 864e5);
  const ring = (rx, ry) => `M${cx - rx},${cy} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0`;
  // [label, rx, ry, size, seconds per orbit, phase (0..1), public?]
  const bodies = [
    ['HERO VIRED', 92, 34, 14, 26, 0.15, false],
    ['RASTA', 160, 58, 18, 44, 0.57, true],
    ['PROMPTLENS', 220, 80, 12, 60, 0.86, true],
    ['SCRIPTSMITH', 270, 98, 9, 76, 0.3, true],
    ['VIYAT', 320, 118, 22, 96, 0.37, true],
    ['LEXI', 320, 118, 10, 96, 0.87, true],
  ];
  const stars = Array.from({ length: 46 }, (_, i) => {
    const x = rnd(i) * W, y = rnd(i + 99) * H;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.5 + rnd(i + 7) * 1.1).toFixed(2)}" fill="${INK}" class="tw" style="animation-delay:-${(rnd(i + 3) * 6).toFixed(2)}s;animation-duration:${(3 + rnd(i + 5) * 5).toFixed(2)}s"/>`;
  }).join('');
  const orbits = [...new Set(bodies.map((b) => `${b[1]},${b[2]}`))]
    .map((k, i) => {
      const [rx, ry] = k.split(',').map(Number);
      return `<path d="${ring(rx, ry)}" fill="none" stroke="${INK}" stroke-opacity=".2"${i % 2 ? ' stroke-dasharray="2 5"' : ''}/>`;
    })
    .join('');
  const planets = bodies
    .map(([label, rx, ry, d, dur, ph, pub]) => {
      const moons =
        label === 'RASTA'
          ? `<g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="9s" repeatCount="indefinite"/>${[0, 120, 240]
              .map((a) => `<circle cx="${(Math.cos((a * Math.PI) / 180) * 21).toFixed(1)}" cy="${(Math.sin((a * Math.PI) / 180) * 21).toFixed(1)}" r="2.6" fill="${ACCENT}"/>`)
              .join('')}</g>`
          : '';
      return `<g><animateMotion dur="${dur}s" begin="-${(dur * ph).toFixed(1)}s" repeatCount="indefinite" path="${ring(rx, ry)}"/>${moons}<circle r="${d / 2}" fill="${pub ? INK : BG}" stroke="${pub ? INK : DIM}"/><g transform="rotate(${-tilt})"><text x="${d / 2 + 7}" y="3" font-family="${MONO}" font-size="10" letter-spacing="1.4" fill="${pub ? ACCENT : DIM}">${label} ${pub ? '●' : '○'}</text></g></g>`;
    })
    .join('');
  const body = `<style>
.tw{animation:tw 5s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.25}50%{opacity:1}}
.sun{animation:sun 4s ease-in-out infinite;transform-origin:${cx}px ${cy}px}@keyframes sun{0%,100%{opacity:.12;transform:scale(1)}50%{opacity:.26;transform:scale(1.3)}}
.up{animation:up .9s cubic-bezier(.2,.7,.2,1) both}@keyframes up{from{opacity:0;transform:translateY(10px)}}
.cur{animation:cur 1s steps(1) infinite}@keyframes cur{50%{opacity:0}}
${reduce}</style>
<rect width="${W}" height="${H}" fill="${BG}"/>${stars}
<g transform="rotate(${tilt} ${cx} ${cy})">${orbits}${planets}</g>
<circle cx="${cx}" cy="${cy}" r="20" fill="${ACCENT}" class="sun" opacity=".18"/><circle cx="${cx}" cy="${cy}" r="10" fill="${ACCENT}"/>
<g class="up"><text x="40" y="56" font-family="${MONO}" font-size="11" letter-spacing="2.2" fill="${DIM}">SYSTEM KL·26 ━━ EPOCH ${now.getUTCFullYear()}.${String(day).padStart(3, '0')}</text></g>
<g class="up" style="animation-delay:.15s"><text x="36" y="132" font-family="${SANS}" font-size="76" font-weight="700" letter-spacing="-2" fill="${INK}">KESHAV</text><text x="36" y="200" font-family="${SANS}" font-size="76" font-weight="700" letter-spacing="-2" fill="${INK}">LADDHA</text></g>
<g class="up" style="animation-delay:.3s"><text x="40" y="236" font-family="${MONO}" font-size="13" letter-spacing="1" fill="${ACCENT}">applied ai · ai backend · builds worlds</text><rect x="392" y="225" width="8" height="14" fill="${ACCENT}" class="cur"/></g>
<text x="40" y="472" font-family="${MONO}" font-size="10" letter-spacing="1.6" fill="${DIM}"><tspan fill="${ACCENT}">●</tspan> VERIFIABLE · PUBLIC<tspan dx="22">○ SELF-REPORTED · PRIVATE</tspan></text>
<text x="${W - 40}" y="472" text-anchor="end" font-family="${MONO}" font-size="10" letter-spacing="1.6" fill="${DIM}">${clock} IN JAIPUR · ${phase}</text>`;
  return svg(W, H, body, `Keshav Laddha: applied AI and AI backend engineer. His work drawn as a planetary system; ${clock} in Jaipur.`);
}

// ---------- the year as a night sky ----------
async function contributions() {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is needed for the contribution calendar');
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-build' },
    body: JSON.stringify({ query: `{user(login:"${USER}"){contributionsCollection{contributionCalendar{weeks{contributionDays{contributionCount date}}}}}}` }),
  });
  const j = await r.json();
  const weeks = j?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!weeks) throw new Error('no contribution calendar: ' + JSON.stringify(j).slice(0, 200));
  const days = weeks.flatMap((w) => w.contributionDays.map((d) => ({ n: d.contributionCount, date: d.date })));
  // GitHub only counts commits on a repo's default branch, so work still on a feature branch
  // (ProjectX's projectx-v2, for one) is added here: my commits not yet on the default branch.
  const byDate = Object.fromEntries(days.map((d) => [d.date, d]));
  const day = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(iso));
  const seen = new Set();
  let extra = 0;
  for (const r of await ownRepos()) {
    for (const b of await branches(r)) {
      if (b === r.default_branch) continue;
      const c = await gh(`/repos/${USER}/${r.name}/compare/${encodeURIComponent(r.default_branch)}...${encodeURIComponent(b)}`);
      for (const k of c?.commits || []) {
        if (seen.has(k.sha) || k.author?.login !== USER) continue;
        seen.add(k.sha);
        const d = byDate[day(k.commit.author.date)];
        if (d) (d.n++, extra++);
      }
    }
  }
  console.log(`sky: ${extra} commits from branches GitHub does not count`);
  return days;
}

const headers = () => {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  return { 'User-Agent': 'profile-build', Accept: 'application/vnd.github+json', ...(token ? { Authorization: `bearer ${token}` } : {}) };
};
async function gh(path) {
  const r = await fetch('https://api.github.com' + path, { headers: headers() });
  return r.ok ? r.json() : null;
}
let repoCache;
async function ownRepos() {
  repoCache ??= ((await gh(`/users/${USER}/repos?sort=pushed&per_page=100&type=owner`)) || []).filter((r) => !r.private && !r.fork && !HIDDEN.has(r.name));
  return repoCache;
}
const branchCache = {};
async function branches(r) {
  branchCache[r.name] ??= ((await gh(`/repos/${USER}/${r.name}/branches?per_page=30`)) || []).map((b) => b.name);
  return branchCache[r.name];
}

function sky(days) {
  const W = 900, H = 250, top = 20, bottom = 200, left = 24, right = W - 24;
  let run = [], best = [];
  const stars = [];
  days.forEach((d, i) => {
    if (d.n) {
      run.push(i);
      if (run.length > best.length) best = run.slice();
    } else run = [];
    if (!d.n) return;
    const wk = Math.floor(i / 7);
    stars.push({ i, x: left + wk * ((right - left) / 53) + rnd(i) * 8, y: top + 8 + (i % 7) * ((bottom - top - 20) / 7) + rnd(i + 7) * 14, r: 1 + Math.min(3, Math.sqrt(d.n) / 1.6), n: d.n });
  });
  const at = Object.fromEntries(stars.map((s) => [s.i, s]));
  const pts = best.map((i) => `${at[i].x.toFixed(1)},${at[i].y.toFixed(1)}`).join(' ');
  let len = 0;
  for (let k = 1; k < best.length; k++) len += Math.hypot(at[best[k]].x - at[best[k - 1]].x, at[best[k]].y - at[best[k - 1]].y);
  const months = [];
  days.forEach((d, i) => {
    const x = left + Math.floor(i / 7) * ((right - left) / 53);
    if ((d.date.endsWith('-01') || i === 0) && !(months.length && x - months[months.length - 1].x < 34)) months.push({ x, m: new Date(d.date + 'T00:00:00Z').toLocaleString('en', { month: 'short', timeZone: 'UTC' }).toUpperCase() });
  });
  const dots = stars
    .map((s) => `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(2)}" fill="${INK}" class="tw" style="animation-delay:-${(rnd(s.i + 1) * 5).toFixed(2)}s"${s.n > 8 ? ' filter="url(#g)"' : ''}/>`)
    .join('');
  const total = days.reduce((a, d) => a + d.n, 0);
  const body = `<style>
.tw{animation:tw 4.5s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.45}50%{opacity:1}}
.ln{stroke-dasharray:${len.toFixed(0)};stroke-dashoffset:${len.toFixed(0)};animation:ln 3s .6s ease-out forwards}@keyframes ln{to{stroke-dashoffset:0}}
.sw{animation:sw 9s linear infinite}@keyframes sw{from{transform:translateX(0)}to{transform:translateX(${right - left}px)}}
${reduce.replace('animation:none', 'animation:none;stroke-dashoffset:0')}</style>
<defs><filter id="g" x="-3" y="-3" width="7" height="7"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="${ACCENT}" stop-opacity="0"/><stop offset="1" stop-color="${ACCENT}" stop-opacity=".07"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="${BG}"/><rect x="${left - 10}" y="${top - 6}" width="${right - left + 20}" height="${bottom - top + 6}" fill="#050607" stroke="${LINE}"/>
<rect x="${left - 10}" y="${top - 6}" width="90" height="${bottom - top + 6}" fill="url(#s)" class="sw"/>
${dots}<polyline points="${pts}" fill="none" stroke="${ACCENT}" stroke-width="1.3" class="ln"/>
${months.map((m) => `<text x="${m.x.toFixed(1)}" y="${bottom + 20}" font-family="${MONO}" font-size="9" letter-spacing="1.2" fill="${DIM}">${m.m}</text>`).join('')}
<text x="${left - 10}" y="${H - 12}" font-family="${MONO}" font-size="11" fill="${DIM}">${stars.length} days with public commits · ${total} contributions · longest run <tspan fill="${ACCENT}">${best.length} days</tspan>, joined in green · company work stays private</text>`;
  return svg(W, H, body, `A year of public GitHub activity drawn as a night sky: ${stars.length} active days, longest run ${best.length} days.`);
}

// ---------- telemetry: latest commits and whether the demos answer ----------
async function latest() {
  // newest commit on any branch, so work on a feature branch shows up too
  const out = [];
  for (const r of (await ownRepos()).slice(0, 4)) {
    let best;
    for (const b of (await branches(r)).slice(0, 10)) {
      const c = (await gh(`/repos/${USER}/${r.name}/commits?sha=${encodeURIComponent(b)}&per_page=1`))?.[0];
      if (c && (!best || c.commit.author.date > best.commit.author.date)) best = c;
    }
    if (best) out.push({ repo: r.name, date: best.commit.author.date.slice(5, 10).replace('-', '·'), msg: best.commit.message.split('\n')[0] });
  }
  return out;
}
async function ping(url) {
  const t = Date.now();
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'follow', headers: { 'User-Agent': 'profile-build' } });
    return { ok: r.status < 500, ms: Date.now() - t };
  } catch {
    return { ok: false, ms: null };
  }
}
function telemetry(commits, demos, now) {
  const W = 900, H = 230;
  const clock = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now);
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
  const rows = commits
    .map((c, i) => `<g class="in" style="animation-delay:${0.2 + i * 0.25}s"><text x="40" y="${78 + i * 30}" font-family="${MONO}" font-size="12" fill="${DIM}">${esc(c.date)}</text><text x="92" y="${78 + i * 30}" font-family="${MONO}" font-size="12" fill="${ACCENT}">${esc(c.repo)}</text><text x="${100 + c.repo.length * 7.3}" y="${78 + i * 30}" font-family="${MONO}" font-size="12" fill="#cfc9bc">━ ${esc(cut(c.msg, Math.max(18, 62 - c.repo.length)))}</text></g>`)
    .join('');
  const up = demos.filter((d) => d.ok).length;
  const stat = demos
    .map((d, i) => {
      const y = 78 + i * 26;
      const c = d.ok ? ACCENT : '#ff7a6b';
      return `<g class="in" style="animation-delay:${0.3 + i * 0.2}s"><circle cx="652" cy="${y - 4}" r="4" fill="${c}" class="pl" style="animation-delay:-${i * 0.4}s"/><text x="666" y="${y}" font-family="${MONO}" font-size="12" fill="#cfc9bc">${esc(d.name)}</text><text x="860" y="${y}" text-anchor="end" font-family="${MONO}" font-size="12" fill="${d.ok ? DIM : '#ff7a6b'}">${d.ok ? `${d.ms} ms` : 'down'}</text></g>`;
    })
    .join('');
  const body = `<style>
.in{animation:in .6s ease-out both}@keyframes in{from{opacity:0;transform:translateX(-6px)}}
.pl{animation:pl 2.4s ease-in-out infinite}@keyframes pl{0%,100%{opacity:1}50%{opacity:.35}}
${reduce}</style>
<rect width="${W}" height="${H}" fill="${BG}"/><rect x="20.5" y="20.5" width="${W - 41}" height="${H - 41}" fill="none" stroke="${LINE}"/>
<line x1="620" y1="21" x2="620" y2="${H - 21}" stroke="${LINE}"/>
<text x="40" y="48" font-family="${MONO}" font-size="10" letter-spacing="2" fill="${DIM}">LATEST PUBLIC COMMITS</text>
<text x="640" y="48" font-family="${MONO}" font-size="10" letter-spacing="2" fill="${DIM}">DEMOS · ${up}/${demos.length} ANSWERING</text>
${rows}${stat}
<text x="40" y="${H - 34}" font-family="${MONO}" font-size="10" letter-spacing="1.4" fill="#4a4945">CHECKED ${esc(clock.toUpperCase())} IST · REDRAWN HOURLY BY A GITHUB ACTION</text>`;
  return svg(W, H, body, `Latest public commits, and ${up} of ${demos.length} live demos answering.`);
}

// ---------- the images that never change ----------
function statement() {
  const W = 900, H = 230;
  // every run of words gets a fixed width (textLength), so the highlights line up whatever serif the viewer has
  const seg = (x, y, t, w, o = {}) => `<text x="${x}" y="${y}" textLength="${w}" lengthAdjust="spacingAndGlyphs" font-family="${SERIF}" font-size="46"${o.italic ? ' font-style="italic"' : ''} fill="${o.fill || INK}">${esc(t)}</text>`;
  const hl = (x, y, w, delay) => `<rect x="${x}" y="${y - 38}" width="${w}" height="50" fill="${ACCENT}" class="hl" style="animation-delay:${delay}s"/>`;
  const sup = (x, y, n) => `<text x="${x}" y="${y - 24}" font-family="${MONO}" font-size="15" font-weight="700" fill="${ACCENT}">${n}</text>`;
  const body = `<style>
.hl{transform-box:fill-box;transform-origin:left;animation:hl .7s cubic-bezier(.3,.7,.2,1) both}@keyframes hl{from{transform:scaleX(0)}}
${reduce}</style>
<rect width="${W}" height="${H}" fill="${BG}"/>
${seg(40, 70, 'I build AI agents that', 430)}${hl(484, 70, 318, 0.4)}${seg(494, 70, 'show their work', 298, { fill: BG })}${sup(808, 70, 1)}${seg(822, 70, ',', 12)}
${seg(40, 132, 'the pipelines', 250)}${seg(304, 132, 'under', 104, { italic: true })}${seg(420, 132, 'them,', 96)}${sup(522, 132, 2)}
${seg(40, 194, 'and the', 140)}${hl(192, 194, 118, 1.0)}${seg(202, 194, 'evals', 98, { fill: BG })}${sup(316, 194, 3)}${seg(340, 194, 'that keep them honest.', 440)}`;
  return svg(W, H, body, 'I build AI agents that show their work, the pipelines under them, and the evals that keep them honest.');
}

function flagship() {
  const W = 900, H = 260, x0 = 20, y0 = 20, w = W - 40, h = H - 40;
  const tile = (i, big, l1, l2) => {
    const x = x0 + (w / 3) * i;
    return `<g class="up" style="animation-delay:${0.3 + i * 0.18}s">${i ? `<line x1="${x}" y1="${y0 + 98}" x2="${x}" y2="${y0 + h}" stroke="${LINE}"/>` : ''}<text x="${x + 24}" y="${y0 + 150}" font-family="${SANS}" font-size="36" font-weight="700" fill="${ACCENT}">${esc(big)}</text><text x="${x + 24}" y="${y0 + 178}" font-family="${MONO}" font-size="11.5" fill="#a8a49a">${esc(l1)}</text><text x="${x + 24}" y="${y0 + 196}" font-family="${MONO}" font-size="11.5" fill="#a8a49a">${esc(l2)}</text></g>`;
  };
  const per = 2 * (w + h);
  const body = `<style>
.up{animation:up .7s cubic-bezier(.2,.7,.2,1) both}@keyframes up{from{opacity:0;transform:translateY(8px)}}
.run{stroke-dasharray:90 ${per - 90};animation:run 6s linear infinite}@keyframes run{to{stroke-dashoffset:-${per}}}
${reduce}</style>
<rect width="${W}" height="${H}" fill="${BG}"/><rect x="${x0 + 0.5}" y="${y0 + 0.5}" width="${w - 1}" height="${h - 1}" fill="#0d0f12" stroke="${LINE}"/>
<rect x="${x0 + 0.5}" y="${y0 + 0.5}" width="${w - 1}" height="${h - 1}" fill="none" stroke="${ACCENT}" stroke-width="1.5" class="run"/>
<line x1="${x0}" y1="${y0 + 98}" x2="${x0 + w}" y2="${y0 + 98}" stroke="${LINE}"/>
<text x="${x0 + 24}" y="${y0 + 38}" font-family="${MONO}" font-size="10" letter-spacing="2" fill="${DIM}">FLAGSHIP · AI PARTNER ASSISTANT · BUILT END TO END</text>
<text x="${x0 + w - 24}" y="${y0 + 38}" text-anchor="end" font-family="${MONO}" font-size="10" letter-spacing="2" fill="${DIM}">○ PRIVATE CODE</text>
<text x="${x0 + 24}" y="${y0 + 76}" font-family="${SANS}" font-size="27" font-weight="700" fill="${INK}">Most agents guess. This one calls a tool.</text>
${tile(0, '133', 'case eval harness, rubric graded', '82% on the first baseline')}${tile(1, '~1000×', 'token under-count found and fixed', 'then daily budgets per partner')}${tile(2, '4m → 0.6s', 'lead search, moved into Postgres', 'down from about 4 minutes')}`;
  return svg(W, H, body, 'Flagship: the AI partner assistant at Hero Vired. 133-case eval harness, 82% on the first baseline; a roughly 1000x token under-count fixed; lead search from about 4 minutes to 0.6 seconds.');
}

function rasta() {
  const W = 900, H = 200, bw = 250, gap = (W - 40 - 3 * bw) / 2, y = 24, bh = 152;
  const box = (i, tag, name, lines) => {
    const x = 20 + i * (bw + gap);
    return `<g class="up" style="animation-delay:${i * 0.2}s"><rect x="${x + 0.5}" y="${y + 0.5}" width="${bw - 1}" height="${bh - 1}" fill="#0d0f12" stroke="${LINE}"/><text x="${x + 18}" y="${y + 30}" font-family="${MONO}" font-size="10" letter-spacing="1.8" fill="${DIM}">${tag}</text><text x="${x + 18}" y="${y + 58}" font-family="${SANS}" font-size="19" font-weight="700" fill="${INK}">${name}</text>${lines.map((l, k) => `<text x="${x + 18}" y="${y + 88 + k * 18}" font-family="${MONO}" font-size="11.5" fill="#a8a49a">${esc(l)}</text>`).join('')}</g>`;
  };
  const arrow = (i) => {
    const x1 = 20 + bw + i * (bw + gap) + 6, x2 = x1 + gap - 12, ym = y + bh / 2;
    return `<line x1="${x1}" y1="${ym}" x2="${x2 - 6}" y2="${ym}" stroke="${ACCENT}" stroke-width="1.5" class="flow"/><path d="M${x2 - 8},${ym - 5} L${x2},${ym} L${x2 - 8},${ym + 5}" fill="none" stroke="${ACCENT}" stroke-width="1.5"/><circle r="3" fill="${ACCENT}"><animateMotion dur="1.8s" begin="${i * 0.9}s" repeatCount="indefinite" path="M${x1},${ym} L${x2 - 6},${ym}"/></circle>`;
  };
  const body = `<style>
.up{animation:up .7s cubic-bezier(.2,.7,.2,1) both}@keyframes up{from{opacity:0;transform:translateY(8px)}}
.flow{stroke-dasharray:4 5;animation:fl 1s linear infinite}@keyframes fl{to{stroke-dashoffset:-9}}
${reduce}</style>
<rect width="${W}" height="${H}" fill="${BG}"/>
${box(0, 'MOON I · PYTHON', 'Pipeline', ['videos, wikis, blogs and', 'podcasts into claims, each', 'linked to its sources'])}
${box(1, 'MOON II · GO', 'Khoj API', ['API-key plans, Redis rate', 'limits, ETags, trust and', 'freshness scores'])}
${box(2, 'MOON III · TYPESCRIPT', 'Taste Concierge', ['an agent that plans trips', 'and checks every pick', 'against the graph'])}
${arrow(0)}${arrow(1)}`;
  return svg(W, H, body, 'Rasta in three parts: a Python pipeline that turns sources into linked claims, a Go API that serves the graph, and an agent that plans trips against it.');
}

function tag(kind) {
  const v = kind === 'v';
  const t = v ? '● VERIFIABLE' : '○ SELF-REPORTED';
  const w = v ? 104 : 124;
  return svg(w, 20, `<rect x=".5" y=".5" width="${w - 1}" height="19" fill="${v ? ACCENT : BG}" stroke="${v ? ACCENT : '#4a4945'}"/><text x="${w / 2}" y="14" text-anchor="middle" font-family="${MONO}" font-size="10" font-weight="700" letter-spacing=".8" fill="${v ? BG : DIM}">${t}</text>`, v ? 'verifiable' : 'self-reported');
}

// ---------- run ----------
const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const write = (dir, name, s) => {
  fs.mkdirSync(path.join(root, dir), { recursive: true });
  fs.writeFileSync(path.join(root, dir, name), s);
  console.log(`${dir}/${name}  ${s.length} bytes`);
};
if (process.argv.includes('--static')) {
  write('assets', 'statement.svg', statement());
  write('assets', 'flagship.svg', flagship());
  write('assets', 'rasta.svg', rasta());
  write('assets', 'verifiable.svg', tag('v'));
  write('assets', 'self-reported.svg', tag('s'));
} else {
  const now = new Date();
  write('out', 'hero.svg', hero(now));
  write('out', 'sky.svg', sky(await contributions()));
  const [commits, demos] = await Promise.all([latest(), Promise.all(DEMOS.map(async ([name, url]) => ({ name, ...(await ping(url)) })))]);
  write('out', 'telemetry.svg', telemetry(commits, demos, now));
}
