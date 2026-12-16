// node --test tests/ : What's on ("Tonight in Beirut") page rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { toTonightData, renderTonight, buildTonight, toOldExploreShape } from '../share/tonight.mjs';

const NOW = Date.parse('2026-12-17T16:00:00+02:00'); // Thursday 4 PM Beirut
const at = (h, dayOffset = 0) => new Date(Date.parse('2026-12-17T00:00:00+02:00') + dayOffset * 86_400_000 + h * 3_600_000).toISOString();
const raw = {
  classes: [
    { uuid: 'a1', name: 'Abs & Glutes - Ladies Only', startTime: at(18), credits: 34, level: 'medium', gymId: 'g1', categories: ['t-dance'], womenOnly: true, commission: 0.2, approval_status: 'approved', instructorId: 'secret', capacity: 9, userBooked: true },
    { uuid: 'a2', name: 'Past Class', startTime: at(10), credits: 10, gymId: 'g1' },
    { uuid: 'a3', name: 'Hidden Class', startTime: at(19), gymId: 'g1', hidden: true },
    { uuid: 'a4', name: 'Pending Class', startTime: at(19), gymId: 'g1', approval_status: 'pending' },
    { uuid: 'a5', name: 'Saturday Dance', startTime: at(11, 2), credits: 40, gymId: 'g1', categories: ['t-dance'] },
  ],
  studios: [{ uuid: 'g1', name: 'Vélo Beirut', location: 'Concorde, Beirut, Lebanon', slug: 'velo-beirut', commission: 0.3, phone: '123', created_at: '2026-12-10T00:00:00Z' }],
  interests: [{ id: 't-dance', name: 'Dance' }],
};

test('only public fields leave the server', () => {
  const data = toTonightData(raw, NOW);
  const json = JSON.stringify(data) + JSON.stringify(toOldExploreShape(data)) + renderTonight(data, NOW);
  for (const bad of ['commission', 'approval_status', 'instructorId', 'secret', 'capacity', 'userBooked', 'phone']) assert.ok(!json.includes(bad), bad);
});

test('past, hidden and unapproved classes are dropped', () => {
  const names = toTonightData(raw, NOW).sessions.map((s) => s.name);
  assert.deepEqual(names, ['Abs & Glutes - Ladies Only', 'Saturday Dance']);
});

test('tonight before 9 PM with classes left, tomorrow after', () => {
  const data = toTonightData(raw, NOW);
  assert.equal(buildTonight(data, NOW).mode, 'tonight');
  assert.match(renderTonight(data, NOW), /<h1 id="h1">Tonight<br>/);
  assert.equal(buildTonight(data, Date.parse('2026-12-17T21:05:00+02:00')).mode, 'tomorrow');
  assert.equal(buildTonight(data, Date.parse('2026-12-17T18:30:00+02:00')).mode, 'tomorrow'); // nothing left today
});

test('board: Beirut times, relative time, Ladies only tag, full Book label', () => {
  const html = renderTonight(toTonightData(raw, NOW), NOW);
  assert.match(html, /datetime="2026-12-17T18:00\+02:00">6:00<span class="ap">PM/);
  assert.match(html, /class="when" data-start="\d+">In 2 h</);
  assert.match(html, />Abs &amp; Glutes<\/a><span class="tag">Ladies only<\/span>/);
  assert.match(html, /aria-label="Book Abs &amp; Glutes at Vélo Beirut, today 6:00 PM"/);
  assert.match(html, /<a class="st" href="\/velo-beirut">Vélo Beirut<\/a> · Concorde/);
});

test('type tiles, dance story, new studio story, and empty state', () => {
  const data = toTonightData(raw, NOW);
  const m = buildTonight(data, NOW);
  assert.deepEqual(m.tiles.map((t) => [t.word, t.count]), [['DANCE', 2]]);
  assert.equal(m.stories[0].titleLines.join(' '), 'Dance this weekend.');
  assert.equal(m.stories[1].eyebrow, 'New on Tamareen');
  const empty = renderTonight({ sessions: [], studios: [], types: [] }, NOW);
  assert.match(empty, /The list is updating/);
  assert.match(empty, /App Store/);
});

test('type filter and day filter come from the address', () => {
  const data = toTonightData(raw, NOW);
  const m = buildTonight(data, NOW, { type: 'dance', day: '2026-12-19' });
  assert.equal(m.typeFilter.name, 'Dance');
  assert.equal(m.selectedDay, '2026-12-19');
  assert.equal(m.days.find((d) => d.key === '2026-12-19').rows.length, 1);
  assert.equal(buildTonight(data, NOW, { type: 'nope' }).typeFilter, null);
});

test('studios row: studios with classes this week, linked, with counts', () => {
  const html = renderTonight(toTonightData(raw, NOW), NOW);
  assert.match(html, /<h2 id="studios">Studios<\/h2><p>1 with classes this week<\/p>/);
  assert.match(html, /<a class="stc" href="\/velo-beirut">.*<span class="stn">Vélo Beirut<\/span><span class="sta">Concorde · 2 classes<\/span>/);
});

test('weekend story uses the busiest class type that weekend', () => {
  const two = {
    ...raw,
    classes: [
      ...raw.classes,
      { uuid: 'y1', name: 'Sat Yoga', startTime: at(9, 2), credits: 20, gymId: 'g1', categories: ['t-yoga'] },
      { uuid: 'y2', name: 'Sun Yoga', startTime: at(9, 3), credits: 20, gymId: 'g1', categories: ['t-yoga'] },
    ],
    interests: [...raw.interests, { id: 't-yoga', name: 'Yoga' }],
  };
  const m = buildTonight(toTonightData(two), NOW, {});
  assert.equal(m.stories[0].titleLines.join(' '), 'Yoga this weekend.');
  assert.equal(m.stories[0].line, 'Two ways to move on Saturday and Sunday.');
  assert.match(m.stories[0].more.href, /type=yoga/);
  // Only dance at the weekend -> dance.
  assert.equal(buildTonight(toTonightData(raw), NOW, {}).stories[0].titleLines.join(' '), 'Dance this weekend.');
});

test('board shows only the day the page is about', () => {
  const late = Date.parse('2026-12-17T21:30:00+02:00'); // after 9 PM: page is about tomorrow
  const data = toTonightData({
    ...raw,
    classes: [
      { uuid: 'b1', name: 'Fri Early', startTime: at(9, 1), credits: 30, gymId: 'g1' },
      { uuid: 'b2', name: 'Sat Class', startTime: at(10, 2), credits: 30, gymId: 'g1' },
    ],
  });
  const m = buildTonight(data, late, {});
  assert.equal(m.mode, 'tomorrow');
  assert.deepEqual(m.board.map((s) => s.uuid), ['b1']);
  const html = renderTonight(data, late, {});
  assert.match(html, /<h2 id="soon">First up tomorrow<\/h2>/);
  // Tonight mode keeps today's classes only.
  const day = buildTonight(toTonightData(raw), NOW, {});
  assert.ok(day.board.every((s) => s.startTime.startsWith('2026-12-17')));
});
