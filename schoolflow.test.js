const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const Mentor = require('./mentor');
const Pilot = require('./pilot');
const at = Date.parse('2026-12-21T19:30:00+08:00');
const people = [
  { name: '普通', vip: false },
  { name: '会员甲', vip: true },
  { name: '会员乙', vip: true },
];
function fixture() {
  const store = new Map();
  const f = vm.runInNewContext(readFileSync('schoolflow.js', 'utf8') + ';SchoolFlow', {
    Mentor,
    localStorage: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
  });
  return f;
}
test('北京时间跨午夜，老师的相邻两节课可以无缝衔接，重叠时禁止排课', () => {
  const f = fixture();
  assert.equal(f.beijing(at), '2026-12-21T19:30');
  assert.equal(f.day(at + 5 * 3600000), '2026-12-22');
  const slot = { at, teacher: '测试老师', minutes: 45 };
  assert.equal(f.plan(0, slot, 0, at - 1), '');
  assert.match(f.plan(0, slot, 0, at - 1), /变更/);
  assert.match(f.plan(1, { ...slot, at: at + 44 * 60000 }, 0, at - 1), /同一时间/);
  assert.equal(f.plan(1, { ...slot, at: at + 45 * 60000 }, 0, at - 1), '');
  assert.match(f.plan(2, { ...slot, at: NaN }, 0, at), /时间/);
  assert.match(f.plan(2, { ...slot, at: at - 61000 }, 0, at), /时间/);
  assert.match(f.plan(2, { ...slot, minutes: -1 }, 0, at), /课时/);
});
test('教师可选会员学生上课，锁定课次名单，重复签到不能重复计数', () => {
  const f = fixture();
  assert.equal(f.members(people, 0).length, 3);
  assert.equal(f.members(people, 2).length, 2);
  assert.ok(f.start(2, 0, 'x', people, at));
  assert.equal(f.start(2, 1, 'a', people, at), '');
  assert.equal(f.online(f.read(2), at + 100), true);
  assert.ok(f.start(2, 2, 'b', people, at + 10));
  assert.ok(f.plan(2, { at, teacher: '林老师', minutes: 45 }, 1, at + 10));
  assert.equal(f.event(2, 'x', 'join', at + 20), false);
  f.event(2, 'a', 'join', at + 21);
  f.event(2, 'a', 'join', at + 22);
  assert.equal(f.assign(2, 2, people, 1), false);
  assert.equal(f.event(2, 'a', 'finish', at + 200), true);
  assert.equal(f.event(2, 'a', 'join', at + 205), false);
  const r = f.metrics(f.read(2), [...people, { vip: true }], 2);
  assert.equal(r.rows.length, 2);
  assert.equal(r.arrived, 1);
  assert.equal(f.assign(2, 1, people, 1), false);
  assert.equal(f.assign(2, 0, people, 1), false);
  assert.equal(f.assign(2, 2, people, 1), true);
  assert.equal(f.assign(2, 2, people, 1), false);
});
test('只认指定学生和课次的真实观看区间，拖到最后、重复片段都不能补齐', () => {
  const f = fixture();
  f.start(0, 0, 'lesson', people, at);
  f.event(0, 'lesson', 'join', at + 50);
  f.event(0, 'lesson', 'finish', at + 70);
  f.assign(0, 1, people, 1, at + 80);
  assert.equal(f.task(0, 2), undefined);
  assert.equal(f.credit(0, 1, at + 10, [[0, 21]], 21), false);
  assert.equal(f.credit(0, 2, at + 80, [[0, 21]], 21), false);
  assert.equal(
    f.credit(
      0,
      1,
      at + 80,
      [
        [20, 21],
        [0, 10],
        [0, 10],
      ],
      21,
    ),
    false,
  );
  assert.equal(f.task(0, 1).percent, 52);
  assert.equal(f.credit(0, 1, at + 80, [[10, 18.9]], 21), false);
  assert.equal(f.credit(0, 1, at + 80, [[18.9, 20]], 21, at + 120), true);
  assert.equal(f.task(0, 1), undefined);
  const m = f.metrics(f.read(0), people, 0, {
    '1-0': { status: '已批改', grade: 98, answer: '不外带' },
    '2-1': { status: '待批改' },
  });
  assert.equal(m.submitted, 1);
  assert.equal(m.pending, 0);
  assert.equal(m.recovered, 1);
  assert.equal(m.arrived, 1);
  assert.equal(m.rows[1].arrived, false);
  const proof = Pilot.attendanceLine(m);
  assert.match(proof, /应到 3 人，直播签到 1 人，未到 2 人/);
  assert.doesNotMatch(proof, /普通|会员甲|98|不外带/);
});
test('新课保留上节缺课任务，旧课补齐不会改变新课出勤', () => {
  const f = fixture();
  f.start(0, 0, 's', people, at);
  f.event(0, 's', 'finish', at + 100);
  f.assign(0, 1, people, 1, at + 101);
  assert.equal(f.plan(0, { teacher: '数学老师', minutes: 45, at: at + 86400000 }, 1, at + 200), '');
  assert.equal(f.task(0, 1).sent, at + 101);
  assert.equal(f.credit(0, 1, at + 101, [[0, 21]], 21), true);
  assert.equal(f.read(0).history.length, 1);
  assert.equal(f.metrics(f.read(0).history[0], people, 0).recovered, 1);
  assert.equal(f.metrics(f.read(0), people, 0).recovered, 0);
  assert.equal(f.assign(0, 2, people, 1), false);
});
test('断开后可重新开课，旧教师窗口不会覆盖新的课堂', () => {
  const f = fixture();
  f.start(0, 1, 'a', people, at);
  assert.equal(f.online(f.read(0), at + 100000), false);
  f.event(0, 'a', 'leave', at + 110000);
  assert.equal(f.start(0, 2, 'b', people, at + 110001), '');
  assert.equal(f.event(0, 'a', 'finish', at + 110010), false);
  assert.equal(f.read(0).phase, 'live');
  assert.equal(f.read(0).history[0].token, undefined);
});
