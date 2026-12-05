import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from './contributions.mjs';

const day = (date, weekday, contributionLevel = 'NONE', contributionCount = 0) => ({ date, weekday, contributionLevel, contributionCount });

const calendar = {
  totalContributions: 390,
  weeks: [
    { contributionDays: [day('2026-11-25', 3), day('2026-11-26', 4, 'FOURTH_QUARTILE', 9), day('2026-11-27', 5), day('2026-11-28', 6)] },
    { contributionDays: ['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'].map((d, w) => day(d, w)) },
  ],
};

const cells = (svg) => [...svg.matchAll(/<rect class="d" x="([\d.]+)" y="([\d.]+)"[^>]*fill="([^"]+)"/g)].map(([, x, y, fill]) => ({ x: +x, y: +y, fill }));

test('draws one cell per day, a partial first week included', () => {
  assert.equal(cells(render(calendar)).length, 11);
});

test('places a day in the row of its weekday', () => {
  const [wed, , , , sun, mon] = cells(render(calendar));
  assert.ok(wed.y > mon.y, 'Wednesday sits below Monday');
  assert.ok(sun.y < mon.y, 'Sunday is the top row');
  assert.ok(wed.x < sun.x, 'the second week is to the right of the first');
});

test('paints the busiest days in the accent and empty days in the tile colour', () => {
  const [, busy, empty] = cells(render(calendar));
  assert.equal(busy.fill, '#93f1f7');
  assert.equal(empty.fill, '#141414');
});

test('gives every contribution level its own colour', () => {
  const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
  const week = { contributionDays: levels.map((level, w) => day(`2026-12-0${w + 1}`, w + 2, level)) };
  const fills = cells(render({ totalContributions: 1, weeks: [week] })).map((c) => c.fill);
  assert.deepEqual(fills, ['#141414', '#253c3e', '#426c6f', '#67a9ad', '#93f1f7']);
});

test('drops a month label that would crowd the next one', () => {
  const week = (start) => ({ contributionDays: [day(start, 0)] });
  const svg = render({ totalContributions: 1, weeks: [week('2026-11-29'), week('2026-12-06'), week('2026-12-13')] });
  const labels = [...svg.matchAll(/<text x="([\d.]+)" y="152"[^>]*>(\w{3})</g)].map(([, x, m]) => [m, +x]);
  const [, dec] = cells(svg);
  assert.deepEqual(labels, [['Dec', dec.x]]);
});

test('shows the yearly total in the heading', () => {
  assert.match(render(calendar), />390 contributions in the last year</);
});

test('uses no em or en dashes', () => {
  assert.doesNotMatch(render(calendar), /[–—]/);
});
