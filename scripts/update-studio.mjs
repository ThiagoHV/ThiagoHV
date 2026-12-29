import fs from 'node:fs';
import path from 'node:path';

const apps = [
  {
    id: 'boraelo',
    name: 'BoraElo',
    url: 'https://boraelo.vercel.app',
    line1: 'Real-time video, voice, screen share, files',
    line2: '& synced music rooms for up to 20 users.',
    stack: ['React', 'LiveKit', 'Supabase'],
  },
  {
    id: 'zerolosses',
    name: 'ZeroLosses',
    url: 'https://zerolosses.vercel.app',
    line1: 'Unlimited local browser video compressor',
    line2: '& universal file format converter.',
    stack: ['TypeScript', 'WebCodecs', 'FFmpeg'],
  },
  {
    id: 'zerodistance',
    name: 'ZeroDistance',
    url: 'https://zero-distance-git.vercel.app',
    line1: 'Browser-based 3D tactical sniper FPS with',
    line2: 'classic maps & custom operators.',
    stack: ['JavaScript', 'WebGL', '3D'],
  },
  {
    id: 'projectchaos',
    name: 'ProjectChaos',
    url: 'https://project-chaos-thiagohv.vercel.app',
    line1: 'Godot action game compiled to WebAssembly',
    line2: 'with instant browser play & cloud saves.',
    stack: ['Godot', 'GDScript', 'WASM'],
  },
  {
    id: 'street2suit',
    name: 'Street2Suit',
    url: 'https://street2suit.vercel.app',
    line1: 'Dual-world English learning platform with',
    line2: 'spaced repetition & live speech drills.',
    stack: ['React', 'TypeScript', 'Supabase'],
  },
];

const wipProject = {
  id: 'actionrpg',
  name: 'ActionRPG',
  url: null,
  line1: '3D dark-fantasy action RPG featuring melee',
  line2: 'combat, directional parry & boss fights.',
  stack: ['Godot 4', 'GDScript', '3D'],
};

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function probe(url) {
  const start = Date.now();
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
      headers: { 'User-Agent': 'ThiagoHV-Studio-Monitor/1.0' },
    });
    const ms = Math.max(1, Date.now() - start);
    if (res.ok) return { ok: true, status: res.status, ms };
    return { ok: false, status: res.status, ms };
  } catch {
    return { ok: false, status: 0, ms: Date.now() - start };
  }
}

function renderCardSvg(project, status) {
  const isLive = status.kind === 'live';
  const isWip = status.kind === 'wip';

  const pillText = isLive
    ? `LIVE · ${status.ms}ms`
    : isWip
      ? 'IN DEV'
      : `DOWN · ${status.code || 'ERR'}`;

  const dotColor = isLive ? '#3fb950' : isWip ? '#f2cf88' : '#f85149';
  const pillTextColor = isLive ? '#c9d1d9' : isWip ? '#f2cf88' : '#ffa198';
  const pillStroke = isLive ? '#202b28' : isWip ? '#332b1e' : '#3d2224';
  const pillFill = isLive ? '#0e1615' : isWip ? '#16130e' : '#181012';

  // Generous symmetrical padding for monospace 10.5px status pills across Windows/macOS/Linux
  const pillW = Math.max(82, Math.round(pillText.length * 7.4 + 30));
  const pillX = 387 - pillW;

  const stackLine = project.stack.join('  ·  ');
  const arrow = project.url ? '↗' : '◇';
  const arrowColor = project.url ? '#8b949e' : '#f2cf88';
  const cornerAccent = isWip ? '#f2cf88' : '#cbd5e1';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="407" height="132" viewBox="0 0 407 132" role="img" aria-label="${esc(project.name)} — ${esc(pillText)}">
  <defs>
    <radialGradient id="g-${project.id}" cx="95%" cy="0%" r="70%">
      <stop offset="0%" stop-color="${cornerAccent}" stop-opacity="0.08"/>
      <stop offset="55%" stop-color="#cbd5e1" stop-opacity="0.02"/>
      <stop offset="100%" stop-color="#0a0d12" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="t-${project.id}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1b212a" stop-opacity="0"/>
      <stop offset="68%" stop-color="${cornerAccent}" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#1b212a" stop-opacity="0"/>
    </linearGradient>
    <style>
      .title { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif; font-size: 16.5px; font-weight: 700; fill: #f4f6f9; letter-spacing: -0.3px; }
      .desc  { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif; font-size: 12.8px; font-weight: 400; fill: #8b949e; }
      .pill  { font-family: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace; font-size: 10.5px; font-weight: 600; letter-spacing: 0.3px; }
      .stack { font-family: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace; font-size: 11.2px; font-weight: 500; fill: #7d8590; }
      .arr   { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 13px; font-weight: 600; fill: ${arrowColor}; }
    </style>
  </defs>

  <!-- Obsidian card matching banner-horizon.gif -->
  <rect x="0.75" y="0.75" width="405.5" height="130.5" rx="14" fill="#0a0d12" stroke="#1b212a" stroke-width="1.2"/>
  <rect x="1.5" y="1.5" width="404" height="129" rx="13" fill="url(#g-${project.id})"/>
  <rect x="28" y="1" width="351" height="1" fill="url(#t-${project.id})"/>

  <!-- Header row: Project title + Live telemetry pill -->
  <text x="20" y="32" class="title">${esc(project.name)}</text>

  <rect x="${pillX}" y="15" width="${pillW}" height="22" rx="11" fill="${pillFill}" stroke="${pillStroke}" stroke-width="1"/>
  <circle cx="${pillX + 12}" cy="26" r="3" fill="${dotColor}"/>
  <text x="${pillX + 21}" y="29.6" class="pill" fill="${pillTextColor}">${esc(pillText)}</text>

  <!-- Clean 2-line description -->
  <text x="20" y="60" class="desc">${esc(project.line1)}</text>
  <text x="20" y="78" class="desc">${esc(project.line2)}</text>

  <!-- Hairline footer separator + monospace stack -->
  <line x1="20" y1="97" x2="387" y2="97" stroke="#151b24" stroke-width="1"/>
  <text x="20" y="116" class="stack">${esc(stackLine)}</text>
  <text x="377" y="116" class="arr">${arrow}</text>
</svg>
`;
}

const results = await Promise.all(apps.map(async (app) => ({ ...app, check: await probe(app.url) })));

const assetsDir = path.resolve('assets');
fs.mkdirSync(assetsDir, { recursive: true });

for (const r of results) {
  const svg = renderCardSvg(
    r,
    r.check.ok ? { kind: 'live', ms: r.check.ms } : { kind: 'down', code: r.check.status }
  );
  fs.writeFileSync(path.join(assetsDir, `card-${r.id}.svg`), svg, 'utf8');
}

fs.writeFileSync(
  path.join(assetsDir, `card-${wipProject.id}.svg`),
  renderCardSvg(wipProject, { kind: 'wip' }),
  'utf8'
);

const onlineCount = results.filter((r) => r.check.ok).length;
const nowUtc = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

const cardLink = (p) => {
  const img = `<img src="./assets/card-${p.id}.svg" width="49%" alt="${p.name}" />`;
  return p.url ? `<a href="${p.url}">${img}</a>` : img;
};

const ordered = [...apps, wipProject];
const block = [
  '<!-- STUDIO:START -->',
  '<p align="center">',
  `  ${cardLink(ordered[0])}&nbsp;&nbsp;${cardLink(ordered[1])}`,
  '  <br />',
  `  ${cardLink(ordered[2])}&nbsp;&nbsp;${cardLink(ordered[3])}`,
  '  <br />',
  `  ${cardLink(ordered[4])}&nbsp;&nbsp;${cardLink(ordered[5])}`,
  '</p>',
  '',
  `<p align="center"><sub><code>${onlineCount}/${apps.length} live</code> &nbsp;·&nbsp; checked daily via GitHub Actions &nbsp;·&nbsp; <code>${nowUtc}</code></sub></p>`,
  '<!-- STUDIO:END -->',
].join('\n');

const readmePath = path.resolve('README.md');
const current = fs.readFileSync(readmePath, 'utf8');
const updated = current.replace(/<!-- STUDIO:START -->[\s\S]*?<!-- STUDIO:END -->/, block);
if (updated === current) {
  console.log('README structure unchanged; SVG cards refreshed.');
} else {
  fs.writeFileSync(readmePath, updated, 'utf8');
  console.log(`Updated README.md + 6 SVG cards (${onlineCount}/${apps.length} live at ${nowUtc})`);
}
