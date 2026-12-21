const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const Matrix = require('./matrix');
const Stage = require('./stage');
const Social = require('./social');
const Mentor = require('./mentor');
const load = (file, key, scope = {}) =>
  vm.runInNewContext(fs.readFileSync(file + '.js', 'utf8') + ';' + key, scope);
const courses = Array.from(load('classroom', 'courses'));
const exercises = load('recap', 'Recap.exercises');
const ids = [0, 1, 2];
const channels = Matrix.channels.map(([code]) => code);
const batch = 'XW-MXWPPCVI';
const accounts = channels.flatMap((channel) =>
  [0, 1].map((slot) => ({ channel, slot, enabled: true, name: '示范 ' + slot })),
);
function plan(chapter, selection = ids, nets = channels) {
  const library = courses.map((c, i) => ({
    ...c,
    units: Mentor.units[i],
    story: Social.plan(i, chapter, c, Mentor, exercises),
  }));
  return Matrix.plan(selection, nets, 'fieldnote', chapter, library);
}
test('each topic creates distinct, complete teaching materials with bounded cuts', () => {
  for (let chapter = 0; chapter < 3; chapter++) {
    const jobs = plan(chapter);
    assert.equal(new Set(jobs.map((j) => j.path)).size, 12);
    for (const i of ids) {
      const selected = jobs.filter((j) => j.i === i);
      assert.equal(new Set(selected.map((j) => j.caption)).size, 4);
      assert.deepEqual(
        selected.map((j) => j.pages),
        [6, 1, 0, 0],
      );
      for (const j of selected) {
        assert.doesNotMatch(j.title + j.caption, /undefined|null/);
        assert.equal(j.summary, Mentor.units[i][chapter][2]);
        if (j.film) {
          assert.equal(j.end - j.start, 13);
          assert.equal(j.start, chapter * 4);
          assert.ok(j.end <= 21);
        }
      }
    }
  }
});
test('account and course attribution is unique, uses no account alias and opens the right lesson', () => {
  const tasks = Matrix.dispatch(plan(1), accounts, batch);
  assert.equal(tasks.length, 24);
  assert.equal(new Set(tasks.map((r) => r.caption)).size, 24);
  assert.equal(new Set(tasks.map((r) => r.link)).size, 24);
  for (const r of tasks) {
    const u = new URL(r.link);
    assert.equal(u.hash, '#experience/scene/replay/' + r.course);
    assert.equal(u.searchParams.get('utm_campaign'), batch);
    assert.ok(!decodeURIComponent(u.search).includes('示范'));
    assert.ok(Matrix.source(u.search, r.course));
    assert.equal(Matrix.source(u.search, (r.course + 1) % 3), null);
    assert.match(r.state, /未外发/);
  }
});
test('an incomplete draft, missing platform or ambiguous account is blocked', () => {
  const jobs = plan(0, [1], ['zh']);
  const zh = accounts.filter((a) => a.channel === 'zh');
  assert.equal(Matrix.validate(jobs, accounts), '');
  assert.match(Matrix.validate([], []), /选/);
  assert.match(
    Matrix.validate(
      jobs,
      zh.map((a) => ({ ...a, enabled: false })),
    ),
    /知乎/,
  );
  assert.match(Matrix.validate(jobs, [{ ...zh[0], name: ' ' }]), /别名/);
  assert.match(Matrix.validate(jobs, [zh[0], { ...zh[1], name: zh[0].name + ' ' }]), /区分/);
  assert.match(Matrix.validate([{ ...jobs[0], caption: ' ' }], accounts), /补全/);
  assert.equal(
    Matrix.dispatch(
      jobs,
      accounts.filter((a) => a.slot === 1),
      batch,
    ).length,
    1,
  );
});
test('only known channel references match and replaying cannot overwrite interest', () => {
  const data = new Map();
  const m = load('matrix', 'Matrix', {
    URLSearchParams,
    localStorage: { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) },
  });
  const q = new URL(Matrix.dispatch(plan(2), accounts, batch)[0].link).search;
  const ref = m.source(q, 0);
  assert.equal(m.source(q.replace('XW-', 'invalid-'), 0), null);
  assert.equal(m.source(q.replace('xhs-1', 'xhs-3'), 0), null);
  assert.equal(m.signal(ref), '未试听');
  assert.equal(m.signal(ref, 'play'), '已试听');
  assert.equal(m.signal(ref, 'intent'), '已留意向');
  assert.equal(m.signal(ref, 'play'), '已留意向');
  assert.equal(data.size, 1);
});
test('all five classroom modes have their own interactions and a valid lesson', () => {
  assert.deepEqual(
    Stage.scenes.map((x) => x.id),
    ['group', 'pair', 'open', 'replay', 'work'],
  );
  assert.equal(new Set(Stage.scenes.map((x) => x.task)).size, 5);
  for (const s of Stage.scenes) assert.ok(courses[Stage.scene(s.id).course]);
  assert.equal(Stage.scene('bad').id, 'group');
  assert.equal(Stage.scene('work').course, 1);
});
