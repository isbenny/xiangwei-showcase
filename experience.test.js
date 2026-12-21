const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const E = require('./experience');
const G = require('./geo');
const sample = 'https://example.org/garden.html';
const start = Date.parse('2026-12-21T19:30:00+08:00');
function flow() {
  const data = new Map();
  return vm.runInNewContext(fs.readFileSync('schoolflow.js', 'utf8') + ';SchoolFlow', {
    localStorage: { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) },
  });
}
const plan = {
  room: { title: '花圃课', assistant: '助教', id: '135792468' },
  teacher: '演示老师',
  at: start,
  minutes: 45,
};
test('课前检测无需课堂号，入场只识别有效的九位编号', () => {
  assert.equal(E.parseCode(), '');
  assert.equal(E.lookup(undefined, flow().read), undefined);
  assert.equal(E.parseCode('135 792 468'), '135792468');
  for (const bad of ['012345678', 'abcdefghz', '1234', '1234567890', '135/792/468'])
    assert.equal(E.parseCode(bad), '');
});
test('课表、入场和出席用同一个课堂，结课移除同步令牌，下一节不沿用原编号', () => {
  const f = flow();
  assert.equal(f.plan(0, plan, 0, start), '');
  assert.equal(E.lookup('135 792 468', f.read).slot.room.title, plan.room.title);
  assert.ok(f.plan(1, { ...plan, teacher: '另一个老师' }, 0, start));
  assert.equal(f.start(0, 0, 's-1', [{}], start, plan.room.id), '');
  assert.equal(E.lookup(plan.room.id, f.read).slot.token, 's-1');
  assert.ok(f.event(0, 's-1', 'join', start));
  assert.ok(f.event(0, 's-1', 'finish', start + 5000));
  assert.equal(f.read(0).token, undefined);
  assert.equal(f.start(0, 0, 's-2', [{}], start + 9000, plan.room.id).includes('更新'), true);
  assert.equal(f.start(0, 0, 's-2', [{}], start + 9000, null), '');
  assert.equal(E.lookup(plan.room.id, f.read), undefined);
  assert.equal(f.read(0).history[0].joined, 0);
});
test('改排后旧的教师窗口无法误开新课，会员课需要有效席位', () => {
  const f = flow();
  f.plan(1, plan, 0, start);
  assert.ok(f.start(1, 0, 'x', [{}], start, plan.room.id));
  assert.equal(f.plan(1, { ...plan, room: undefined }, 1, start), '');
  assert.ok(f.start(1, 0, 'x', [{ vip: true }], start, plan.room.id));
  assert.equal(f.read(1).phase, 'ready');
});
test('只接受课堂服务商 HTTPS 邀请，拒绝用户信息、外域及跳转', () => {
  const url = 'https://www.tencentclass.net/latest/class.html?classid=123456789';
  assert.equal(E.providerLink(url), url);
  assert.equal(
    E.providerLink(
      url + '&back_url=' + encodeURIComponent('https://www.tencentclass.net/latest/login.html'),
    ).startsWith(url),
    true,
  );
  for (const bad of [
    url.replace('https', 'http'),
    url.replace('.net/', '.net.example/'),
    url.replace('www', 'x@www'),
    url + '&back_url=https://example.org',
    url.replace('class.html', 'test.html'),
    'javascript:void(0)',
  ])
    assert.equal(E.providerLink(bad), '');
});
test('有实际读数才显示掉帧比例', () => {
  assert.equal(E.quality({ totalVideoFrames: 100, droppedVideoFrames: 2 }), '2 / 100');
  for (const q of [
    null,
    {},
    { totalVideoFrames: 0, droppedVideoFrames: 0 },
    { totalVideoFrames: 1, droppedVideoFrames: 3 },
  ])
    assert.equal(E.quality(q), '—');
});
test('问答命中仅使用公开内容，价格未知时保留缺口', () => {
  assert.equal(G.find(G.example, '孩子学完有练习吗？')[1], G.example.practice);
  assert.equal(G.find(G.example, '正式课收费多少'), null);
  assert.ok(G.valid({ ...G.example, extraQ: '如何收费？' }));
  const d = { ...G.example, extraQ: '正式课收费多少？', extraA: '请向教务咨询' };
  assert.equal(G.find(d, '正式课收费多少')[1], d.extraA);
});
test('公开网页的可见回答与结构化数据一致，安全转义，不读取课堂记录', () => {
  const d = {
    ...G.example,
    lesson: '</script><img onerror=bad> & "样例"',
    student: 'private-record',
  };
  const page = G.render(G.clean(d));
  const data = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])[
    '@graph'
  ];
  assert.equal(data[0].description, d.lesson);
  assert.deepEqual(
    data[1].mainEntity.map((q) => [q.name, q.acceptedAnswer.text]),
    G.rows(d),
  );
  assert.doesNotMatch(page, /private-record|<img/);
  assert.equal((page.match(/<h2>/g) || []).length, 4);
  assert.match(page, /&lt;img/);
});
test('禁止把私人入场地址或非 HTTPS 地址带到公开网页', () => {
  for (const url of [
    'javascript:void(0)',
    'https://example.com/#experience/join/135792468',
    'https://www.tencentclass.net/latest/class.html?classid=123',
    'https://example.org/?token=x',
  ])
    assert.throws(() => G.render({ ...G.example, url }));
  assert.throws(() =>
    G.render({
      ...G.example,
      access: 'https://www.tencentclass.net/latest/class.html?classid=123',
    }),
  );
});
test('手工核验引用，品牌提及和准确命中页面分别判断', () => {
  assert.deepEqual(G.citations(G.example, sample, '向唯课堂 [1](' + sample + '#q1)'), {
    mentioned: true,
    cited: true,
  });
  assert.deepEqual(G.citations(G.example, sample, '向唯课堂 https://example.org/garden.html.old'), {
    mentioned: true,
    cited: false,
  });
  assert.deepEqual(
    G.citations(G.example, sample, '来源 https://example.org.other.com/garden.html'),
    { mentioned: false, cited: false },
  );
  assert.equal(G.citations(G.example, 'not-a-url', 'test'), null);
});
test('独立发布页无需 JavaScript 才能查看问答，构建中未内联私人课堂号', () => {
  const output = fs.readFileSync('classroom.html', 'utf8');
  assert.doesNotMatch(output, /[?&](?:classid|schoolid|userid)=\w+/i);
  assert.match(output, /向唯课堂正在连接云教室/);
  assert.equal(fs.readFileSync('garden.html', 'utf8'), G.render(G.example));
  // An accidental literal script end inside a bundled template would break page startup.
  for (const [, code] of output.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(code);
});
