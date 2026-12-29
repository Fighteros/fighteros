// Draws the chart in the README: a stack of containers for every month since 2020.
//   GITHUB_TOKEN=... node scripts/contributions.mjs <login> <folder>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const SINCE = '2020-01';
const AWAY = { from: '2022-02', to: '2024-11', label: 'Military service' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// The two versions of the portfolio: containers in a port at night, and the parts of a machine.
const THEMES = {
  dark: { type: 'archivo', ink: '#fff4ea', soft: '#a3acbd', line: '#3d4761', steel: '#ffb38f', hot: '#ff7a45', paint: ['#ff4a1f', '#ff5a2a', '#ff3d14', '#ff7a45', '#ffe3d0', '#fff6ef', '#e2330f', '#ff4a1f', '#ff7a45', '#1f4dff'] },
  light: { type: 'instrument', ink: '#15161a', soft: '#59606c', line: '#b3b8c3', hot: '#ff3d12', paint: ['#1a1b20', '#30323a', '#c3c7d0', '#1a1b20', '#454852', '#d3d6dd', '#ff3d12', '#30323a'] },
};
// Phones get a stack for every quarter, so the containers stay big enough to see.
const LAYOUTS = {
  wide: { width: 846, height: 286, ground: 230, tallest: 118, months: 1, title: 27, text: 14.5 },
  phone: { width: 358, height: 332, ground: 276, tallest: 138, months: 3, title: 20, text: 13.5 },
};
const PERIOD = { 1: 'month', 3: 'quarter' };
const TOP = 20; // Space between the chart and what comes before it.

const font = (name) => readFileSync(new URL(`./fonts/${name}.woff2`, import.meta.url), 'base64');
const round = (n) => +n.toFixed(2);
const mix = (from, to, share) =>
  '#' + [1, 3, 5].map((i) => Math.round(parseInt(from.slice(i, i + 2), 16) * (1 - share) + parseInt(to.slice(i, i + 2), 16) * share).toString(16).padStart(2, '0')).join('');

/** Adds the days up by month or by quarter. A period without contributions keeps its place, with a count of 0. */
export function periods(days, months) {
  const last = days.at(-1).date.slice(0, 7);
  const found = [];
  for (let year = +SINCE.slice(0, 4), month = +SINCE.slice(5); ; month += months) {
    if (month > 12) [year, month] = [year + 1, month - 12];
    const name = (m) => `${year}-${String(m).padStart(2, '0')}`;
    const [from, to] = [name(month), name(month + months - 1)];
    if (from > last) return found;
    const count = days.reduce((sum, day) => (day.date.slice(0, 7) >= from && day.date.slice(0, 7) <= to ? sum + day.count : sum), 0);
    found.push({ from, to, count });
  }
}

/** How many contributions a container holds, so that the tallest stack has 22 of them at most. */
export const capacity = (most) => [1, 2, 5, 10, 20, 50, 100].find((size) => most / size <= 22) ?? Math.ceil(most / 22);

/** A container keeps its colour for good: it depends on its month and its place in the stack, and on nothing else. */
function colour(paint, from, level) {
  let hash = 2166136261;
  for (const letter of `${from}/${level}`) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  return paint[((hash ^ (hash >>> 13)) >>> 0) % paint.length];
}

export function render(days, theme, layout) {
  const { type, ink, soft, line, steel, hot, paint } = THEMES[theme];
  const { width, height, ground, tallest, months, title, text } = LAYOUTS[layout];
  const stacks = periods(days, months);
  const best = stacks.reduce((a, b) => (b.count > a.count ? b : a));
  const now = stacks.at(-1);
  const holds = capacity(best.count);
  const total = stacks.reduce((sum, { count }) => sum + count, 0);

  const label = ({ from }) => (months === 1 ? MONTHS[+from.slice(5) - 1] : `Q${(+from.slice(5) + 2) / 3}`) + ` ${from.slice(0, 4)}`;

  const pitch = width / stacks.length;
  const depth = pitch * 0.17;
  const wide = pitch * 0.72;
  const step = tallest / Math.max(8, Math.ceil(best.count / holds)); // A handful of containers doesn't become a few giant ones.
  const high = step - Math.min(1, step * 0.18);
  const left = (index) => index * pitch;
  const top = ({ count }) => ground - Math.ceil(count / holds) * step;

  // Every container is a front, a side and a roof. Those of one colour share a path.
  const shapes = new Map();
  const shape = (fill, points) => shapes.set(fill, `${shapes.get(fill) ?? ''}M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}Z`);
  const container = (x, y, fill) => {
    shape(mix(fill, '#000000', 0.38), [[x + wide, y], [x + wide + depth, y - depth], [x + wide + depth, y + high - depth], [x + wide, y + high]]);
    shape(mix(fill, '#ffffff', 0.32), [[x, y], [x + depth, y - depth], [x + wide + depth, y - depth], [x + wide, y]]);
    shape(fill, [[x, y], [x + wide, y], [x + wide, y + high], [x, y + high]]);
  };
  const paths = () => {
    const all = [...shapes].map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join('');
    shapes.clear();
    return all;
  };
  const words = (x, y, content, { size = text, fill = soft, anchor = 'start', bold = false } = {}) =>
    `<text x="${round(x)}" y="${round(y)}" font-size="${size}" fill="${fill}"${anchor === 'start' ? '' : ` text-anchor="${anchor}"`}${bold ? ' class="b"' : ''}>${content}</text>`;
  const rule = (d, stroke = line, thick = 1) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${thick}"/>`;

  // The rows are drawn from the bottom up, so that every roof is covered by the container on it.
  let yard = '';
  stacks.forEach((stack, i) => {
    for (let level = 1; level <= Math.ceil(stack.count / holds); level++) {
      container(left(i), ground - level * step, colour(paint, stack.from, level));
      yard += paths();
    }
  });

  // Two notes: what the best stack is worth, and what has arrived in the month that isn't over yet. That one is still on
  // its way down in a container of its own. A note never covers a stack, and the two never cover each other.
  const room = (content) => content.length * text * 0.58;
  const skyline = (from, to) => Math.min(ground, ...stacks.filter((_, i) => left(i) < to && left(i) + wide + depth > from).map(top)) - depth;
  const legs = Math.max(62, pitch * 5.4);
  const reach = Math.max(96, pitch * 8.6);

  const record = ` in ${label(best)}`;
  const beside = left(stacks.indexOf(best));
  const needs = 31 + room(best.count + record);
  const toRight = beside + wide + depth + needs < width - reach || beside < needs;
  const peak = { x: toRight ? beside + wide + depth + 5 : beside - 5, way: toRight ? 1 : -1, long: 20 };
  peak.ends = [peak.x + 26 * peak.way, peak.x + (26 + room(best.count + record)) * peak.way].sort((a, b) => a - b);
  peak.y = Math.min(top(best) + 2, skyline(...peak.ends) - 7);

  const present = ` this ${PERIOD[months]}`;
  const x = left(stacks.length - 1);
  const fresh = { x: x - 5, way: -1, long: steel ? Math.max(20, x - 1 - (width - legs)) : 20 };
  fresh.ends = [fresh.x - fresh.long - 6 - room(now.count + present), fresh.x];
  fresh.y = Math.min(top(now) - high / 2 - 20, ground - tallest * 0.34, skyline(...fresh.ends) - 7);
  const both = best !== now && best.count > 0 && now.count > 0;
  if (both && Math.abs(fresh.y - peak.y) < 21 && fresh.ends[0] < peak.ends[1] && fresh.ends[1] > peak.ends[0]) fresh.y = peak.y - 21;

  const note = ({ x, y, way, long }, count, rest) => rule(`M${round(x)} ${round(y)}h${round(long * way)}`)
    + `<circle cx="${round(x)}" cy="${round(y)}" r="2.6" fill="${hot}"/>`
    + words(x + (long + 6) * way, y + 4.5, `<tspan class="b" fill="${ink}">${count}</tspan>${rest}`, { anchor: way > 0 ? 'start' : 'end' });
  const notes = (best !== now && best.count ? note(peak, best.count, record) : '') + (now.count ? note(fresh, now.count, present) : '');

  container(x, fresh.y - high / 2, hot);
  const arriving = paths();
  const [hook, beam] = [fresh.y - high / 2 - depth, ground - tallest - 40];
  const [middle, near, far, mast] = [x + wide / 2, width - 1.5, width - legs, width - legs * 0.38];
  const crane = steel
    ? rule(`M${round(near)} ${ground}V${beam}M${round(far)} ${ground}V${beam}M${round(far)} ${ground - 34}L${near} ${ground - 66}H${round(far)}`, line, 1.6)
      + rule(`M${round(width - reach)} ${beam}H${width}`, line, 3.4)
      + rule(`M${round(width - reach + 4)} ${beam}L${round(mast)} ${beam - 20}L${near} ${beam}M${round(mast)} ${beam - 20}V${beam}`, line, 1.2)
      + rule(`M${round(middle - wide * 0.34)} ${beam}V${round(hook)}M${round(middle + wide * 0.34)} ${beam}V${round(hook)}`, steel, 0.8)
      + rule(`M${round(middle - wide * 0.7)} ${beam}h${round(wide * 1.4)}`, steel, 5)
    : '';

  // Years, as many as fit. One that has just begun is pushed back into the picture, or waits until there is room for it.
  const small = text - 1;
  const figures = small * 2.5;
  const every = Math.ceil((figures + 8) / (pitch * (12 / months)));
  let free = 0;
  const years = stacks.map(({ from }, i) => {
    const at = Math.min(left(i), width - figures);
    if (!from.endsWith('-01') || (from.slice(0, 4) - SINCE.slice(0, 4)) % every || at < free) return '';
    free = at + figures + 4;
    return words(at, ground + 19, from.slice(0, 4), { size: small });
  }).join('');
  const [start, end] = [stacks.findIndex(({ to }) => to >= AWAY.from), stacks.findLastIndex(({ from }) => from <= AWAY.to)];
  const away = rule(`M${round(left(start))} ${ground + 28}v6H${round(left(end) + wide)}v-6`)
    + words((left(start) + left(end) + wide) / 2, ground + 50, AWAY.label, { size: small, anchor: 'middle' });

  const heading = `${total.toLocaleString('en')} contributions since ${SINCE.slice(0, 4)}`;
  const facts = [`One stack for every ${PERIOD[months]}, private work included.`, `A container holds up to ${holds}.`];
  const caption = layout === 'wide' ? words(0, TOP + 47, facts.join(' ')) : facts.map((fact, i) => words(0, TOP + 42 + i * 18, fact)).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${heading}"><title>${heading}</title>`
    + `<style>@font-face{font-family:T;src:url(data:font/woff2;base64,${font(type)})}@font-face{font-family:T;font-weight:700;src:url(data:font/woff2;base64,${font(`${type}-bold`)})}`
    + `text{text-rendering:geometricPrecision;font-family:T,-apple-system,"Segoe UI",Helvetica,Arial,sans-serif}.b{font-weight:700}</style>`
    + words(0, TOP + title * 0.82, heading, { size: title, fill: ink, bold: true }) + caption
    + crane + rule(`M0 ${ground + 0.5}H${width}`) + yard + arriving + notes + years + away
    + '</svg>\n';
}

async function ask(query, token) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'contributions-chart' },
    body: JSON.stringify({ query }),
  });
  const json = await response.json();
  if (!response.ok || json.errors || !json.data?.user) throw new Error(`GitHub GraphQL failed (${response.status}): ${JSON.stringify(json.errors ?? json)}`);
  return json.data.user;
}

/** Every day up to today. The API gives one year at a time, so all of them are asked for together. */
async function fetchDays(login, token) {
  const user = `user(login: ${JSON.stringify(login)})`;
  const today = new Date().toISOString().slice(0, 10);
  const years = Array.from({ length: +today.slice(0, 4) - +SINCE.slice(0, 4) + 1 }, (_, i) => +SINCE.slice(0, 4) + i);
  const found = await ask(`{ ${user} { ${years.map((year) => `y${year}: contributionsCollection(from: "${year}-01-01T00:00:00Z", to: "${year}-12-31T23:59:59Z") { contributionCalendar { weeks { contributionDays { date contributionCount } } } }`).join(' ')} } }`, token);
  return years
    .flatMap((year) => found[`y${year}`].contributionCalendar.weeks.flatMap((week) => week.contributionDays).filter(({ date }) => date.startsWith(`${year}-`)))
    .filter(({ date }) => date <= today)
    .map(({ date, contributionCount }) => ({ date, count: contributionCount }));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [login, folder] = process.argv.slice(2);
  if (!login || !folder || !process.env.GITHUB_TOKEN) throw new Error('usage: GITHUB_TOKEN=... node scripts/contributions.mjs <login> <folder>');
  const days = await fetchDays(login, process.env.GITHUB_TOKEN);
  for (const theme of Object.keys(THEMES)) {
    for (const layout of Object.keys(LAYOUTS)) writeFileSync(join(folder, `chart-${theme}-${layout}.svg`), render(days, theme, layout));
  }
}
