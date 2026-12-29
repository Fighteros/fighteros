import { test } from 'node:test';
import assert from 'node:assert/strict';
import { capacity, periods, render } from './contributions.mjs';

const PICTURES = ['dark', 'light'].flatMap((theme) => ['wide', 'phone'].map((layout) => [theme, layout]));

/** Every day from the start of 2020 to `last`, with as many contributions as `count` says. */
function history(last, count = () => 0) {
  const days = [];
  for (let time = Date.UTC(2020, 0, 1); time <= Date.parse(last); time += 864e5) {
    const date = new Date(time).toISOString().slice(0, 10);
    days.push({ date, count: count(date) });
  }
  return days;
}
const on = (counts) => (date) => counts[date] ?? 0;

/** The widest these typefaces get, per letter: digits, the bold title, the notes and the sentences. As measured in a browser. */
const spread = (text, bold) => (/^\d+$/.test(text) ? 0.62 : bold ? 0.565 : text.length < 24 ? 0.52 : 0.46);

/** The words in a picture and the space they take. */
const words = (svg) =>
  [...svg.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)" font-size="([\d.]+)"([^>]*)>(.*?)<\/text>/g)].map(([, x, y, size, more, content]) => {
    const text = content.replace(/<[^>]+>/g, '');
    const width = text.length * size * spread(text, more.includes('class="b"'));
    const left = +x - (more.includes('"end"') ? width : more.includes('"middle"') ? width / 2 : 0);
    return { text, left, right: left + width, top: y - size * 0.72, bottom: +y };
  });
const containers = (svg) =>
  [...svg.matchAll(/<path fill="#\w{6}" d="(M[^"]+)Z"/g)].map(([, d]) => {
    const points = d.match(/[\d.-]+/g).map(Number);
    const [xs, ys] = [points.filter((_, i) => i % 2 === 0), points.filter((_, i) => i % 2)];
    return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  });
const touch = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const said = (svg) => words(svg).map(({ text }) => text);

test('a month without contributions keeps its place', () => {
  const months = periods(history('2020-04-10', on({ '2020-01-31': 2, '2020-04-01': 5 })), 1);
  assert.deepEqual(months, [
    { from: '2020-01', to: '2020-01', count: 2 },
    { from: '2020-02', to: '2020-02', count: 0 },
    { from: '2020-03', to: '2020-03', count: 0 },
    { from: '2020-04', to: '2020-04', count: 5 },
  ]);
});

test('a quarter adds up its three months, and a year has four of them', () => {
  const quarters = periods(history('2021-02-01', on({ '2020-10-01': 1, '2020-11-15': 2, '2020-12-31': 4, '2021-01-01': 8 })), 3);
  assert.deepEqual(quarters.map(({ from, to, count }) => [from, to, count]), [
    ['2020-01', '2020-03', 0], ['2020-04', '2020-06', 0], ['2020-07', '2020-09', 0], ['2020-10', '2020-12', 7], ['2021-01', '2021-03', 8],
  ]);
});

test('no stack has more than 22 containers', () => {
  for (let most = 0; most < 6000; most++) assert.ok(Math.ceil(most / capacity(most)) <= 22, `${most} contributions`);
  assert.deepEqual([22, 23, 205, 334].map(capacity), [1, 2, 10, 20]);
});

test('draws a container for every ten that were started, and one more that is arriving', () => {
  const svg = render(history('2020-03-31', on({ '2020-01-05': 205, '2020-02-05': 11, '2020-03-05': 1 })), 'dark', 'wide');
  const faces = [...svg.matchAll(/<path fill="#\w{6}" d="(M[^"]+)"/g)].flatMap(([, d]) => d.match(/M/g));
  assert.equal(faces.length / 3, 21 + 2 + 1 + 1);
  assert.ok(said(svg).some((text) => text.endsWith('A container holds up to 10.')));
});

test('a container keeps its colour when time goes on', () => {
  const daily = (date) => date.charCodeAt(9) % 4;
  const fills = (last) => [...render(history(last, daily), 'dark', 'wide').matchAll(/<path fill="(#\w{6})" d="M/g)].map(([, fill]) => fill);
  const before = fills('2026-10-31');
  assert.deepEqual(fills('2026-12-31').slice(0, before.length - 3), before.slice(0, -3)); // The last three are the arriving container.
});

test('says the total, the best month and the current one', () => {
  const days = history('2026-12-29', on({ '2021-09-09': 1205, '2026-12-01': 100, '2026-12-29': 7 }));
  const wide = said(render(days, 'light', 'wide'));
  assert.ok(wide.includes('1,312 contributions since 2020') && wide.includes('1205 in Sep 2021') && wide.includes('107 this month'), wide.join('\n'));
  const phone = said(render(days, 'light', 'phone'));
  assert.ok(phone.includes('1205 in Q3 2021') && phone.includes('107 this quarter'), phone.join('\n'));
});

test('on the first day of a month there is nothing to say about it yet', () => {
  const texts = said(render(history('2027-01-01', on({ '2026-12-01': 5 })), 'dark', 'wide'));
  assert.ok(!texts.some((text) => text.includes('this month')));
  assert.ok(texts.includes('2027'));
});

test('words stay inside the picture and never cover a stack or each other, whatever the future brings', () => {
  let seed = 1;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let run = 0; run < 240; run++) {
    const last = new Date(Date.UTC(2026, 11, 29) + Math.floor(random() * 2200) * 864e5).toISOString().slice(0, 10);
    const [usual, calm] = [random() ** 2 * 12, random()];
    const months = {};
    const days = history(last, (date) => Math.floor((months[date.slice(0, 7)] ??= random() < calm ? 0 : random() ** 2 * usual) * random() * 2));
    for (const [theme, layout] of PICTURES) {
      const svg = render(days, theme, layout);
      const width = +svg.match(/width="(\d+)"/)[1];
      const [texts, stacks] = [words(svg), containers(svg)];
      const where = `${theme} ${layout}, run ${run}, until ${last}`;
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, where);
      texts.forEach((text, i) => {
        assert.ok(text.left >= -1 && text.right <= width + 1, `"${text.text}" leaves the picture: ${where}`);
        assert.ok(!stacks.some((stack) => touch(text, stack)), `"${text.text}" covers a stack: ${where}`);
        for (const other of texts.slice(i + 1)) assert.ok(!touch(text, other), `"${text.text}" covers "${other.text}": ${where}`);
      });
    }
  }
});

test('needs nothing from outside and has no em or en dashes', () => {
  for (const [theme, layout] of PICTURES) {
    const svg = render(history('2026-12-29', () => 1), theme, layout);
    assert.doesNotMatch(svg, /[–—]/);
    assert.doesNotMatch(svg.replace('http://www.w3.org/2000/svg', ''), /https?:|href/);
  }
});
