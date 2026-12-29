import fs from 'node:fs';
import path from 'node:path';

const apps = [
  {
    name: 'BoraElo',
    url: 'https://boraelo.vercel.app',
    about: 'Video, voice, screen share, files & synced music rooms for up to 20 users',
    stack: '`React` `LiveKit` `WebRTC` `Supabase`',
  },
  {
    name: 'ZeroLosses',
    url: 'https://zerolosses.vercel.app',
    about: 'Unlimited 100% local browser video compressor & universal file converter',
    stack: '`TypeScript` `WebCodecs` `FFmpeg.wasm`',
  },
  {
    name: 'ZeroDistance',
    url: 'https://zero-distance-git.vercel.app',
    about: 'Browser-based 3D tactical sniper FPS with classic maps & custom operators',
    stack: '`JavaScript` `WebGL` `3D`',
  },
  {
    name: 'ProjectChaos',
    url: 'https://project-chaos-thiagohv.vercel.app',
    about: 'Fast-paced Godot action game exported to WebAssembly with cloud saves',
    stack: '`Godot` `GDScript` `WASM` `Supabase`',
  },
  {
    name: 'Street2Suit',
    url: 'https://street2suit.vercel.app',
    about: 'Dual-world English learning web app with spaced repetition & speech drills',
    stack: '`React` `TypeScript` `Supabase`',
  },
];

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

const results = await Promise.all(apps.map(async (app) => ({ ...app, check: await probe(app.url) })));

const rows = results.map((r) => {
  const badge = r.check.ok
    ? `\`🟢 Online · ${r.check.ms}ms\``
    : `\`🟠 HTTP ${r.check.status || 'ERR'}\``;
  return `| [**${r.name}**](${r.url}) | ${badge} | ${r.about} | ${r.stack} |`;
});

rows.push(
  `| **ActionRPG** | \`🛠️ In Dev\` | 3D dark-fantasy action RPG with melee combat, parry/dodge & boss fights | \`Godot 4\` \`GDScript\` \`3D\` |`
);

const onlineCount = results.filter((r) => r.check.ok).length;
const nowUtc = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

const block = [
  '<!-- STUDIO:START -->',
  '| Project | Live Status | What it does | Stack |',
  '| :--- | :--- | :--- | :--- |',
  ...rows,
  '',
  `<sub>⚡ **${onlineCount}/${apps.length} live apps online** · Auto-monitored daily via GitHub Actions · Last check: ${nowUtc}</sub>`,
  '<!-- STUDIO:END -->',
].join('\n');

const readmePath = path.resolve('README.md');
const current = fs.readFileSync(readmePath, 'utf8');
const updated = current.replace(/<!-- STUDIO:START -->[\s\S]*?<!-- STUDIO:END -->/, block);
if (updated === current) {
  console.log('No README changes.');
} else {
  fs.writeFileSync(readmePath, updated, 'utf8');
  console.log(`Updated README.md (${onlineCount}/${apps.length} online at ${nowUtc})`);
}
