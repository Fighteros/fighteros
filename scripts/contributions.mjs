import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const C = { bg: '#000000', tile: '#141414', line: '#262626', ink: '#ffffff', dim: '#71717a', accent: '#93f1f7' };
const LEVELS = { NONE: C.tile, FIRST_QUARTILE: '#253c3e', SECOND_QUARTILE: '#426c6f', THIRD_QUARTILE: '#67a9ad', FOURTH_QUARTILE: C.accent };
const SANS = `Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
const MONO = `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const W = 1200, PAD = 56, GAP = 4, TOP = 166;
const mono = (x, y, s, fill, anchor = 'start') =>
  `<text x="${x}" y="${y}" font-family="${MONO}" font-size="14" letter-spacing="1" fill="${fill}" text-anchor="${anchor}">${s}</text>`;

export function render({ totalContributions, weeks }) {
  const pitch = Math.min(22, (W - 2 * PAD + GAP) / weeks.length);
  const cell = +(pitch - GAP).toFixed(2);
  const H = Math.round(TOP + 7 * pitch - GAP + 48);
  const heading = `${totalContributions.toLocaleString('en')} contributions in the last year`;

  const months = [];
  let cells = '';
  weeks.forEach(({ contributionDays }, col) => {
    const x = +(PAD + col * pitch).toFixed(2);
    const month = MONTHS[+contributionDays[0].date.slice(5, 7) - 1];
    if (months.at(-1)?.month !== month) {
      if (months.length && x - months.at(-1).x < 3 * pitch) months.pop();
      months.push({ month, x });
    }
    for (const d of contributionDays) {
      const y = +(TOP + d.weekday * pitch).toFixed(2);
      cells += `<rect class="d" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="4" fill="${LEVELS[d.contributionLevel]}"/>`;
    }
  });

  const legend = Object.values(LEVELS)
    .map((fill, i) => `<rect x="${W - PAD - 48 - (4 - i) * 20 - 14}" y="86" width="14" height="14" rx="3" fill="${fill}"/>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${heading}"><title>${heading}</title>`
    + `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="20" fill="${C.bg}" stroke="${C.line}"/>`
    + `<text x="${PAD}" y="58" font-family="${MONO}" font-size="16" letter-spacing="2" fill="${C.accent}">CONTRIBUTIONS</text>`
    + `<text x="${PAD}" y="104" font-family="${SANS}" font-size="32" font-weight="600" letter-spacing="-0.5" fill="${C.ink}">${heading}</text>`
    + mono(W - PAD - 48 - 5 * 20 - 8, 98, 'Less', C.dim, 'end') + legend + mono(W - PAD, 98, 'More', C.dim, 'end')
    + months.map(({ month, x }) => mono(x, TOP - 14, month, C.dim)).join('')
    + cells
    + '</svg>\n';
}

const QUERY = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
  totalContributions weeks { contributionDays { date weekday contributionCount contributionLevel } } } } } }`;

async function fetchCalendar(login, token) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'contributions-card' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  });
  const json = await res.json();
  const calendar = json.data?.user?.contributionsCollection.contributionCalendar;
  if (!res.ok || json.errors || !calendar) throw new Error(`GitHub GraphQL failed (${res.status}): ${JSON.stringify(json.errors ?? json)}`);
  return calendar;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [login, out] = process.argv.slice(2);
  if (!login || !out || !process.env.GITHUB_TOKEN) throw new Error('usage: GITHUB_TOKEN=... node scripts/contributions.mjs <login> <out.svg>');
  writeFileSync(out, render(await fetchCalendar(login, process.env.GITHUB_TOKEN)));
}
