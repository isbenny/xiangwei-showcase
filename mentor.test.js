const { test } = require('node:test');
const assert = require('node:assert/strict');
const M = require('./mentor');
const R = require('./recap');
const S = require('./social');
const zip = require('./pack');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const courses = vm.runInNewContext(readFileSync('classroom.js', 'utf8') + ';courses');
for (const [i, course] of courses.entries()) {
  test(course.title + ' · 课堂问答和讲解位置一致', () => {
    const cuts = M.cuts(i);
    assert.ok(M.predict[i](course.ask) >= 0);
    M.units[i].forEach(([name, q], j) => {
      assert.equal(M.predict[i](q), j);
      assert.equal(M.predict[i](name), j);
      assert.ok(cuts[j].start <= M.chapters[j] && cuts[j].end > M.chapters[j] && cuts[j].end <= 21);
    });
    const recap = R.summarize(i, course, null, M);
    assert.ok(recap.text.includes(R.exercises[i].save));
    assert.ok(S.plan(i, recap.focus, course, M, R.exercises).title);
  });
}
test('接受不同问法，拒答无关内容、跨课问题和不支持的百分数', () => {
  for (const [q, k] of [
    ['为什么不是24米', 2],
    ['老师，算周长为什么要乘 2？', 1],
    ['周长怎么算', 1],
    ['25%', -1],
    ['为什么不是 25％', -1],
    ['哪天能补课', -1],
    ['', -1],
    ['维修保修范围', -1],
  ])
    assert.equal(M.predict[0](q), k, q);
  assert.equal(M.predict[1]('设备花屏怎么办'), 0);
  assert.equal(M.predict[2]('斜率是多少'), 1);
});
test('回看只累计不同区间，不能通过跳到结尾提高覆盖率', () => {
  const ranges = [
    [12, 16],
    [1, 3],
    [3, 7],
    [2, 4],
    [8, 8],
    [-10, 0],
    [1, Infinity],
    [7, 1],
  ];
  assert.deepEqual(M.mergeRanges(ranges), [
    [1, 7],
    [12, 16],
  ]);
  assert.equal(M.pct({ ranges, duration: 20 }), 50);
  assert.equal(M.pct({ ranges: [[19, 20]], duration: 20 }), 5);
  assert.equal(M.pct(), 0);
});
test('建议优先处理老师退回的作业，其次才是最近一道错题', () => {
  const error = { kind: 'drill', value: '15 米', chapter: 2, ok: false, reason: '先数四条边' };
  assert.equal(
    M.recommend(0, [error], { status: '已退回', feedback: '补充计算过程' })[1],
    '补充计算过程',
  );
  assert.match(M.recommend(0, [error])[1], /先数四条边/);
  assert.match(M.recommend(0, [{ ...error, ok: true }, error])[0], /答对了/);
  assert.match(M.recommend(0, [])[0], /例题/);
});
test('结课摘要使用事件、错误知识点和匹配到的讲义，过滤原始消息和私人标记', () => {
  const sample = {
    events: [['00:03', '讲义第 2 页']],
    chat: [
      { from: '学员', t: '围栏为什么不能用长乘宽？' },
      { from: '讲师', t: '不公开标记' },
      { from: '学员', t: '不公开标记' },
    ],
    quiz: 'done',
    picked: 2,
    stop: 1234,
  };
  const r = R.summarize(0, courses[0], sample, M);
  assert.equal(r.focus, 2);
  assert.equal(r.at, 1234);
  assert.match(r.sources, /1、2 页.*随堂测验.*提问匹配 1/);
  assert.match(r.text, /易错提醒/);
  assert.match(r.text, /课堂答疑/);
  assert.doesNotMatch(JSON.stringify(r), /不公开标记/);
  const empty = R.summarize(0, courses[0], { ...sample, picked: -1, quiz: 'off', chat: [] }, M);
  assert.doesNotMatch(empty.text, /易错提醒|随堂题|课堂答疑/);
});
test('剪辑标记按公布答案、提问和时间排序，短录播与无标记录播均不越界', () => {
  assert.deepEqual(
    M.highlight(
      [
        { rank: 4, time: 16, label: '解析' },
        { rank: 1, time: 18, label: '翻页' },
        { rank: 9, time: 200, label: '越界' },
      ],
      22,
    ),
    { start: 8, end: 20, reason: '解析' },
  );
  assert.equal(M.highlight([], 5).start, 0);
  assert.equal(M.highlight([], 5).end, 5);
  assert.equal(M.highlight([], 0), null);
  assert.equal(M.highlight(null, 60).start, 48);
});
test('图文模板标识唯一，九个知识点有对应的标题、解析和自测', () => {
  assert.equal(new Set(S.themes.map(([k]) => k)).size, 11);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const plan = S.plan(i, j, courses[i], M, R.exercises);
      assert.equal(plan.title, M.units[i][j][1]);
      assert.equal(plan.body, M.units[i][j][2]);
      assert.equal(plan.solution, R.exercises[i].solution);
      assert.equal(plan.save, R.exercises[i].save);
    }
});
test('图文压缩包保留原始二进制和 UTF-8 配文，文件清单可用', async () => {
  const png = Uint8Array.of(137, 80, 78, 71, 0, 255);
  const blob = zip([
    { file: 'note-01.png', data: png },
    { file: 'caption.txt', data: '小红书学习笔记' },
  ]);
  const bytes = Buffer.from(await blob.arrayBuffer());
  assert.equal(blob.type, 'application/zip');
  assert.equal(bytes.readUInt16LE(bytes.length - 12), 2);
  for (const needle of [png, '小红书学习笔记', 'caption.txt', 'note-01.png'])
    assert.ok(bytes.includes(needle));
});
