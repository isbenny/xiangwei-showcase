const { test } = require('node:test');
const assert = require('node:assert/strict');
const { systems, summarize, coach, csv } = require('./business.js');
const expected = {
  enroll: [5, 1, 2],
  school: [140, 84, 1],
  stock: [96, 36, 3],
  finance: [63500, 10500, 2],
  repair: [5, 1, 2],
  retail: [60850, '5.5%', 2],
  ads: [12700, '3.03', 2],
  schedule: [5, '40.0%', 2],
};
for (const d of systems)
  test(d[1], () => {
    const result = summarize(d[0], d[11]);
    assert.deepEqual(result.values, expected[d[0]]);
    assert.equal(result.result.length, d[11].length);
    assert.throws(() => summarize(d[0], [['A', 'A', 1, -1, 1]]));
  });
test('课时核销不能超过总课时', () =>
  assert.throws(() => summarize('school', [['B', 'A', 10, 11, 0]]), /课时/));
test('咨询分派与未知需求', () => {
  assert.deepEqual(
    coach('能试听吗？有回放吗？可以退费吗？').map((v) => v[0]),
    ['回放', '试听', '退费'],
  );
  assert.equal(coach('你好')[0][0], '需求待确认');
});
test('导出保留引号并抑制公式', () => assert.equal(csv([['=1+1', 'a"b']]), '\uFEFF"\'=1+1","a""b"'));
