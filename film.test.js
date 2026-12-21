const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { series, common, make, srt, timing, subs, attribution, lessonPages } = require('./film/story.mjs');
const { durations } = require('./film/durations.mjs');
const { topics, topicDraft } = require('./film/topics.mjs');
const { mix, locate, rate, soundFile } = require('./film/mix.mjs');
const file = (path) => fs.statSync('film/' + path).size > 100;
test('机械设计三条样片和十二个选题的双音色配音不需要外部模型', () => {
  assert.deepEqual(
    series.map((s) => s.id),
    ['assembly', 'drawing', 'bom'],
  );
  assert.equal(topics.length, 12);
  const stories = topics.map(topicDraft);
  for (const [i, x] of series.entries()) {
    assert.ok(file('media/' + x.id + '.mp4') && file('media/' + x.id + '.jpg'));
    const p = make('idea', x.title);
    assert.equal(p.scenes.length, durations[i].length);
    assert.equal(p.id, x.id);
    const shots = timing(p.scenes.map((s, k) => ({ ...s, duration: durations[i][k] })));
    assert.ok(shots.at(-1).to > 25 && shots.at(-1).to < 45);
    assert.match(srt(shots), /^1\n00:00:00,000 -->/);
    assert.ok(Math.abs(subs(shots).at(-1).end - shots.at(-1).to) < 0.01);
    stories.push(p);
  }
  for (const p of stories) {
    assert.match(p.scenes.at(-1).text, /主页/);
    assert.deepEqual(make('idea', p.title), p);
    for (const { text } of p.scenes) for (const v of ['m', 'f']) assert.ok(file(soundFile(text, v)));
  }
  for (const text of common) assert.ok(file(soundFile(text, 'm')) && file(soundFile(text, 'f')));
});
test('原声、课件、脚本保留讲解，独立设置钩子和引流', () => {
  for (const kind of ['record', 'talk']) assert.ok(make(kind, '定位夹具').scenes[1].source);
  const slides = make(
    'slides',
    '',
    '',
    '',
    lessonPages.map((text) => ({ text })),
  );
  assert.equal(slides.scenes.length, 5);
  for (const s of slides.scenes.slice(1, -1)) assert.ok(soundFile(s.text, 'm'));
  assert.ok(make('idea', '为什么同心配合后轴套还能滑？').id === 'assembly');
  const p = make('script', '轴套已经同心。检查轴肩端面。', '哪里错了？', '来试一试。');
  assert.deepEqual(
    p.scenes.map((x) => x.text),
    ['哪里错了？', '轴套已经同心。检查轴肩端面。', '来试一试。'],
  );
  assert.throws(() => make('idea', ' '));
});
test('静音提示、选段和混音总长一致', () => {
  const a = new Float32Array(3 * rate);
  assert.throws(() => locate(a, 2));
  a.fill(0.2, rate, rate * 2);
  const [s, e] = locate(a, 2);
  assert.ok(s <= 1 && e >= 2 && e - s <= 2.3);
  const p = make('talk', '原声');
  const m = mix(p, { music: true }, [a, a, a]);
  assert.ok(Math.abs(m.seconds - 9.6) < 0.001);
  assert.ok(m.samples.every((x) => Number.isFinite(x) && Math.abs(x) < 1));
});
test('账号链接和学员练习材料可区分', () => {
  const u = (id) => new URL(attribution({ id, net: 'douyin' }, 'a', 'assembly'));
  assert.notEqual(u('a').href, u('b').href);
  assert.equal(u('a').searchParams.get('lesson'), 'assembly');
  assert.ok(u('a').pathname.endsWith('/film/trial.html'));
  for (const f of ['shaft.step', 'sleeve.step', 'plate.step', 'plate.dxf', 'bom.csv', 'interview.txt'])
    assert.ok(file('practice/' + f));
});
test('机械术语读音与文字数字', () => {
  const { phonemes, speakText } = require('./film/voice/phone.mjs');
  const dic = require('./film/voice/dict.json');
  assert.deepEqual(phonemes('公差', dic), phonemes('工叉', dic));
  assert.deepEqual(phonemes('夹具', dic), phonemes('家具', dic));
  assert.equal(speakText('120×80'), '一百二十乘以八十');
});
