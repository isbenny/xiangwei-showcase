const { test } = require('node:test');
const assert = require('node:assert/strict');
const Study = require('./study');
const Pilot = require('./pilot');
const Mentor = require('./mentor');
const vm = require('node:vm');
const { readFileSync } = require('node:fs');

test('课堂字幕清除时间轴，提取的每一条能返回对应原句', () => {
  const source = Study.lines(
    'WEBVTT\r\n1\r\n00:00:00.000 --> 00:00:05.000\r\n先观察花圃。注意要分清面积和周长！\n2\n00:00:05,000 --> 00:00:06,000\n四条边相加得到周长。',
  );
  assert.equal(source.length, 3);
  const points = Study.extract(source);
  assert.ok(points.length && points.length <= 3);
  points.forEach((note) => assert.equal(note.body, source[note.source - 1]));
  assert.deepEqual(Study.extract([]), []);
});
test('按批准的材料检索，不用错误的数字拼出答案', () => {
  const refs = ['操场跑道长 1,200 米。', '检查序列号和购买凭证。', '作业完成率为 5%。'];
  assert.equal(Study.match('为什么要购买凭证', refs), 1);
  assert.equal(Study.match('今天的天气', refs), -1);
  assert.equal(Study.match('请问作业完成率为什么是 25%？', refs), -1);
  assert.equal(Study.match('请问作业完成率为什么是 25 ％？', refs), -1);
  assert.ok(Study.supported('1200米', refs[0]));
  assert.equal(Study.supported('2', refs[0]), false);
});
test('课堂问题可以换一种问法，但要有讲义依据', () => {
  const refs = [
    '门店盘点时按货架编号逐件核对实物。',
    '系统库存与实物不一致时，优先核查当天收货和退货单，找出可能的出入库差异。',
    '交给店长复核。',
  ];
  assert.equal(Study.match('库存对不上先查什么？', refs), 1);
  assert.equal(Study.match('这个月收入多少？', refs), -1);
});
test('直播标记处理稍后开始录制、不同场次及片尾边界', () => {
  const recordings = [
    { time: 3000, duration: 20, session: 1 },
    { time: 4000, duration: 6, session: 1000 },
  ];
  const mark = { source: 'live', session: 1000, pos: 5 };
  assert.deepEqual(Study.playback(mark, recordings), { index: 2, time: 2 });
  assert.equal(Study.playback({ ...mark, pos: 1 }, recordings), null);
  assert.equal(Study.playback({ ...mark, pos: 9 }, recordings), null);
  assert.equal(Study.playback({ ...mark, session: 500 }, recordings), null);
  assert.deepEqual(Study.playback({ source: 'sample', pos: 15.3 }, []), { index: 0, time: 15.3 });
  assert.deepEqual(Study.playback({ source: 'recording', session: 4000, pos: 2 }, recordings), {
    index: 2,
    time: 2,
  });
});
test('答错、布置、答错重试、通过和退回作业有各自的状态', () => {
  const events = [];
  const code = () => Study.progress(events).code;
  assert.equal(code(), 'empty');
  events.unshift({ kind: 'drill', value: '40%', chapter: 2, ok: false, at: 1 });
  assert.equal(code(), 'wrong');
  events.unshift({ kind: 'plan', id: 'A', chapter: 2, at: 2 });
  assert.equal(code(), 'sent');
  events.unshift({ kind: 'drill', ok: true, task: 'B', at: 3 });
  assert.equal(code(), 'sent');
  events.unshift({ kind: 'drill', ok: false, task: 'A', at: 4 });
  assert.equal(code(), 'wrong');
  assert.equal(Study.pendingPlan(events).id, 'A');
  events.unshift({ kind: 'drill', ok: true, task: 'A', at: 5 });
  assert.equal(code(), 'done');
  assert.equal(Study.pendingPlan(events), null);
  assert.equal(Study.progress(events, { status: '已退回', feedback: '补充过程' }).code, 'returned');
  assert.equal(Study.progress(events, { status: '待批改' }).code, 'review');
  events.unshift({ kind: 'drill', ok: false, at: 6 });
  assert.equal(code(), 'wrong');
});
test('录播复练只能更新当前学员和课程，重复标记合并', () => {
  const store = new Map();
  const env = {
    Study,
    Mentor,
    crypto,
    note() {},
    localStorage: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
  };
  const journey = vm.runInNewContext(readFileSync('journey.js', 'utf8') + '; Journey', env);
  const study = vm.runInNewContext(readFileSync('study.js', 'utf8') + '; Study', {
    Journey: journey,
    crypto,
    note() {},
  });
  const mark = {
    source: 'sample',
    session: 0,
    pos: 15.3,
    chapter: 2,
    text: '私人问题',
    label: '回看',
  };
  study.addMark(0, 0, mark);
  study.addMark(0, 0, mark);
  assert.equal(journey.read(0, 0).marks.length, 1);
  assert.equal(JSON.stringify(journey.read(0, 0).events).includes(mark.text), false);
  journey.log(0, 0, 'plan', { id: 'A', chapter: 2 });
  journey.attempt(1, 0, 'drill', 1, ['25%', '5%', '20%'], 1, '');
  assert.equal(Study.progress(journey.read(0, 0).events).code, 'sent');
  journey.attempt(0, 0, 'drill', 1, ['25%', '5%', '20%'], 1, '');
  assert.equal(Study.progress(journey.read(0, 0).events).code, 'done');
  assert.equal(Study.progress(journey.read(1, 0).events).code, 'ok');
  assert.equal(Study.progress(journey.read(0, 1).events).code, 'empty');
});
test('本机模型返回无效来源、新增数字或篡改算式时拒绝使用', async () => {
  const { checkOutput, infer } = await import('./classroom-local.mjs');
  const lines = ['6 × 4 = 24 平方米。'];
  const note = (body, source = 1) =>
    checkOutput({ items: [{ source, title: '面积', body }] }, lines);
  assert.throws(() => note('缺少依据', 2), /reference/);
  assert.throws(() => note('30:00人'), /number/);
  assert.throws(() => note('24 × 4 = 6'), /number/);
  assert.equal(note('先观察长方形')[0].source, 1);
  assert.equal(note(lines[0])[0].body, lines[0]);
  await assert.rejects(infer({ lines: Array(61).fill('超长') }), /input/);
});
test('没有工时不估收益，正负差值按实测计算', () => {
  assert.match(Pilot.delta('', 1, '备课'), /待实测/);
  assert.match(Pilot.delta(-1, 0, '备课'), /待确认/);
  assert.match(Pilot.delta(20.5, 5, '备课'), /减少 15.5/);
  assert.match(Pilot.delta(10, 15, '备课'), /增加 5/);
  assert.match(Pilot.delta(0, 0, '备课'), /用时相同/);
});
test('五种客户目标和不同对接方式生成独立的验收建议', () => {
  const goals = new Set();
  for (let aim = 0; aim < 5; aim++)
    for (let context = 0; context < 4; context++)
      for (let mode = 0; mode < 4; mode++) {
        const r = Object.fromEntries(Pilot.plan({ aim, context, mode }));
        assert.ok(r.试点准备 && r.授课验证 && r.对接方式);
        assert.match(r.工时对照, /待实测/);
        goals.add(r.验收动作);
      }
  assert.equal(goals.size, 5);
});

const Tour = require('./tour');
test('两道花圃题的图示、答案与讲评一致', () => {
  const first = vm.runInNewContext(readFileSync('classroom.js', 'utf8') + ';courses[0]');
  const second = vm.runInNewContext(readFileSync('notebook.js', 'utf8') + ';Notebook.practice(0)');
  for (const [cols, rows, question] of [
    [6, 4, first],
    [8, 3, second],
  ]) {
    const length = (cols + rows) * 2;
    assert.equal(question.options[question.answer], length + ' 米');
    assert.equal(
      (Tour.diagram(cols, rows, 'area').match(/class="tileIn"/g) || []).length,
      cols * rows,
    );
    assert.equal((Tour.diagram(cols, rows, 'edge').match(/r="4.1"/g) || []).length, length);
  }
  assert.match(Tour.result(0, []).feedback[0], /另外两条边/);
  assert.match(Tour.result(2, []).feedback[0], /面积/);
  assert.equal(Tour.result(first.answer, []).ok, true);
  assert.equal(Tour.result(first.answer, []).done, false);
  assert.equal(Tour.result(0, [2]).done, false);
  const retry = Tour.result(2, [0, 2, second.answer]);
  assert.equal(retry.tries, 3);
  assert.equal(retry.done, true);
});
test('只对照本次复练的原题与新题，后续答题不会误报为复练', () => {
  const events = [
    { kind: 'drill', task: 'latest', ok: true, value: '22 米', at: 5 },
    { kind: 'plan', id: 'latest', from: '24 米', at: 4 },
    { kind: 'drill', task: 'old', ok: true, value: '22 米', at: 3 },
    { kind: 'plan', id: 'old', from: '10 米', at: 2 },
  ];
  assert.equal(Study.progress(events).reason, '原题 24 米 → 新题 22 米');
  events.unshift({ kind: 'quiz', ok: true, at: 6 });
  assert.equal(Study.progress(events).code, 'ok');
});
test('新示范课沿用学员及其他课程记录，保留旧数据原件', () => {
  const legacy = {
    people: [{ name: '测试', vip: true }],
    active: 0,
    tasks: { 0: '旧题', 1: '其他课' },
    work: { '0-0': '旧解答', '0-2': '保留' },
    attendance: { '0-0': true, '0-1': true },
    watched: { '0-0': 15, '0-2': 7 },
  };
  const snapshot = JSON.stringify(legacy);
  const store = new Map([['xw-demo-school-v1', snapshot]]);
  vm.runInNewContext(readFileSync('school.js', 'utf8'), {
    localStorage: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
  });
  assert.equal(store.get('xw-demo-school-v1'), snapshot);
  const saved = JSON.parse(store.get('xw-demo-school-garden-v1'));
  assert.deepEqual(saved.people, legacy.people);
  assert.deepEqual(saved.tasks, { 1: '其他课' });
  assert.deepEqual(saved.work, { '0-2': '保留' });
  assert.deepEqual(saved.attendance, { '0-1': true });
  assert.deepEqual(saved.watched, { '0-2': 7 });
});
