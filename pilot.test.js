const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const Pilot = require('./pilot');

const trial = { aim: 4, context: 1, mode: 0, project: '内部样例', target: '以同一节课的签到为准' };
const records = [1, 2, 3].map((i) => ({ result: 1, ref: '核对表 A-0' + i }));
const evidence = {
  topic: '测试课堂',
  metrics: {
    rows: [{ name: '私密姓名', work: '私密作业' }, {}],
    arrived: 1,
    waiting: 0,
    recovered: 1,
  },
};
const css = readFileSync('report.css', 'utf8');

test('六个试点场景各有三项可验证动作，空白草稿不产生虚构结果', () => {
  assert.equal(Pilot.profiles.length, 6);
  const cases = new Set();
  for (const [aim, profile] of Pilot.profiles.entries()) {
    const model = Pilot.review({ aim });
    assert.equal(model.profile.label, profile.label);
    assert.equal(model.tests.length, 3);
    assert.equal(model.passed, 0);
    assert.equal(model.decision, '待确认');
    assert.equal(model.gaps.length, 3);
    assert.match(model.time, /待实测/);
    for (const item of model.tests) {
      assert.ok(item.name && item.test && item.proof);
      assert.equal(item.state, '待验证');
      cases.add(item.test);
    }
  }
  assert.equal(cases.size, 18);
});
test('缺少依据、验证中、未通过、待复测与待双方复核彼此区分', () => {
  const review = (tests) => Pilot.review({ ...trial, tests });
  assert.equal(review([]).decision, '待验证');
  assert.equal(review(records.slice(0, 2)).decision, '验证中');
  const missing = review([records[0], { result: 1, ref: '   ' }, records[2]]);
  assert.equal(missing.passed, 2);
  assert.equal(missing.decision, '待补依据');
  assert.equal(review([{ result: 1, ref: '待补充' }]).passed, 0);
  assert.equal(Pilot.review({ ...trial, tests: records, target: '待确认' }).decision, '待确认');
  for (const result of [2, 3]) {
    const blocker = review([{ result: 1 }, { result }, records[2]]);
    assert.equal(blocker.decision, '需复测');
    assert.match(blocker.next, /缺席识别/);
  }
  assert.equal(review(records).decision, '待双方复核');
  for (const changed of [
    { context: 3 },
    { mode: 3 },
    { target: '  ' },
    { mode: 2 },
    { mode: 2, aim: 5 },
  ]) {
    const model = Pilot.review({ ...trial, tests: records, ...changed });
    assert.equal(model.decision, '待确认');
    assert.ok(model.gaps.length);
  }
});
test('本节数据仅用于出勤场景，只展示汇总，不导出学生记录', () => {
  for (const aim of Pilot.profiles.keys()) {
    const m = Pilot.review({ ...trial, aim }, evidence);
    for (const result of [Pilot.markdown(m), Pilot.standalone(m, css)]) {
      assert.doesNotMatch(result, /私密姓名|私密作业/);
      assert.equal(result.includes('本节应到 2 人'), aim === 4);
      assert.equal(result.includes('测试课堂'), aim === 4);
    }
  }
});
test('两页方案、离线网页和可编辑稿显示同一份结果，用户输入作为纯文本', () => {
  const model = Pilot.review(
    {
      ...trial,
      project: '<script>org()</script>',
      target: '<img src=x onerror=run()>',
      tests: [...records.slice(0, 2), { result: 1, ref: '[描述](test) <iframe>' }],
    },
    null,
    Date.parse('2026-12-20T16:10:00Z'),
  );
  const web = Pilot.standalone(model, css);
  assert.equal((web.match(/<article /g) || []).length, 2);
  assert.ok(web.includes(Pilot.paper(model)));
  assert.ok(web.includes(css));
  assert.doesNotMatch(Pilot.markdown(model), /\[描述\]\(test\)/);
  for (const out of [web, Pilot.markdown(model)]) {
    assert.match(out, /2026-12-21/);
    assert.match(out, /湖南向唯科技有限公司/);
    assert.match(out, /3 \/ 3 项有依据且符合/);
    assert.match(out, /待双方复核/);
    assert.match(out, /核对表 A-01/);
    assert.doesNotMatch(out, /<script|<iframe|<img|<a href/i);
  }
});
test('公开样例为模拟场景，无已通过记录、外部脚本或编辑控件', () => {
  const example = readFileSync('pilot-example.html', 'utf8');
  assert.match(example, /教学试点样例/);
  assert.match(example, /0 \/ 3 项有依据且符合/);
  assert.doesNotMatch(example, /<script|<input|<button|<textarea|<iframe|<link /i);
});

test('不同试点只验证本轮约定的教学流程', () => {
  assert.match(Pilot.review(trial).teaching, /缺席/);
  assert.doesNotMatch(Pilot.review(trial).teaching, /连麦/);
  assert.match(Pilot.review({ ...trial, aim: 1, mode: 2 }).teaching, /字幕/);
  assert.match(Pilot.review({ ...trial, aim: 5, mode: 0 }).teaching, /音视频/);
});
