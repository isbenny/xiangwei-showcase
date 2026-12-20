// A small retrieval model for three recorded lessons. Only teacher-approved explanations are returned.
const Mentor = (() => {
  const units = [
    [
      [
        '认识长和宽',
        '长方形有几条边？',
        '花圃长 6 米、宽 4 米。长方形的对边相等，有两条长和两条宽。',
        [
          '长方形的长和宽',
          '花圃的长和宽是多少',
          '有几条长和宽',
          '对边相等是什么意思',
          '这个花圃有多长多宽',
        ],
      ],
      [
        '围一圈算周长',
        '算周长为什么要乘 2？',
        '围栏沿四条边走一圈。长和宽各有两条，所以周长是（6 ＋ 4）× 2 ＝ 20 米。',
        [
          '周长怎么算',
          '为什么要乘二',
          '周长为什么要乘以2',
          '围一圈要多少米围栏',
          '为什么是20米',
          '只加长和宽可以吗',
          '怎么求周长',
          '为什么不是10米',
        ],
      ],
      [
        '铺一面算面积',
        '围栏为什么不能用长乘宽？',
        '6 × 4 ＝ 24 平方米，算的是铺满花圃的面积。围栏只量边长，周长是 20 米。米量长度，平方米量面积。',
        [
          '周长和面积有什么区别',
          '面积怎么算',
          '为什么不是24米',
          '为什么是24平方米',
          '怎么区分米和平方米',
          '面积用什么单位',
          '铺草皮怎么算',
          '怎么区分周长和面积',
          '什么时候长乘宽',
        ],
      ],
    ],
    [
      [
        '记录故障',
        '客户说花屏，第一步做什么？',
        '先记下设备和花屏现象，再看工单里缺少哪些信息。',
        ['设备花屏怎么办', '显示器故障怎么记录', '工单分派从哪里开始', '用户报修什么问题'],
      ],
      [
        '补充材料',
        '没有序列号怎么办？',
        '记录已有订单线索，请对方补充序列号和购买凭证，再核对对应设备。',
        [
          '只有订单号怎么办',
          '缺序列号能申请吗',
          '需要什么资料凭证',
          '要补充哪些信息',
          '订单和序列号',
        ],
      ],
      [
        '核实保修',
        '可以直接承诺免费换新吗？',
        '凭证齐全后，还要核对保修范围和故障类型。暂时不要答应换新，也不要直接拒保。',
        ['能否换新', '可以拒保吗', '能不能承诺免费维修', '怎样判断保修范围', '确认后怎么处理'],
      ],
    ],
    [
      [
        '读数找规律',
        '表格里的 x、y 有什么关系？',
        'x 取 0、1、2 时，y 依次取 1、3、5。从相邻两列的差入手。',
        ['表格怎么看', '一次函数的规律', '数列关系是什么', 'y和x的值是多少'],
      ],
      [
        '斜率与增量',
        'x 增加 1，y 怎么变？',
        '每多 1 个 x，y 就增加 2。x 多 2 时，y 会多 4。常数项不影响增量。',
        ['斜率是多少', 'x增加2时y增加多少', '为什么变化量是2', '常数项影响增量吗', '自变量怎么变'],
      ],
      [
        '代入求值',
        'x 等于 4 时，y 是多少？',
        '把 x 换成 4，先乘再加。2 × 4 + 1 = 9，别忘了最后的常数项。',
        ['x=4怎么代入', '为什么等于9', '如何求函数值', '先乘还是先加', '怎么求y的值'],
      ],
    ],
  ];
  const chapters = [0, 10, 15.3];
  const shifts = [
    [1, 1, 2],
    [1, 2, 2],
    [2, 2, 2],
  ];
  const drillChapters = [
    [2, 1, 1],
    [2, 2, 2],
    [1, 1, 1],
  ];
  // IDF weighted character n-grams tolerate Chinese without whitespace or a tokenizer.
  const features = (text) => {
    const words = String(text)
      .normalize('NFKC')
      .toLowerCase()
      .replace(
        /(?:怎么|什么|为什么|多少|可以|是否|能不能|如何|到底|还是|一个|这个|请问|老师|应该|能否|出来|这里)/g,
        ' ',
      )
      .split(/[^\p{L}\p{N}%]+/u);
    const grams = new Set();
    for (const word of words)
      for (let n = 2; n <= 4; n++)
        for (let i = 0; i + n <= word.length; i++) grams.add(word.slice(i, i + n));
    return [...grams];
  };
  function train(lessons) {
    const documents = lessons.flatMap((u, k) =>
      [u[0], u[1], ...u[3]].map((text) => ({ k, f: features(text) })),
    );
    const df = new Map();
    for (const { f } of documents) for (const g of f) df.set(g, (df.get(g) || 0) + 1);
    const vector = (f) => {
      const a = new Map(
        f.map((g) => [g, Math.log((documents.length + 1) / (1 + (df.get(g) || 0))) + 1]),
      );
      const norm = Math.hypot(...a.values()) || 1;
      for (const [g, v] of a) a.set(g, v / norm);
      return a;
    };
    const examples = documents.map(({ k, f }) => ({ k, v: vector(f) }));
    return (t) => {
      t = String(t).normalize('NFKC');
      if (/\d\s*%/.test(t)) return -1;
      if (
        lessons === units[0] &&
        (t.match(/\d+(?:\.\d+)?/g) || []).some(
          (n) => !['2', '4', '6', '10', '20', '24'].includes(n),
        )
      )
        return -1;

      const q = vector(features(t));
      const scores = examples
        .map(({ k, v }) => [k, [...v].reduce((sum, [term, w]) => sum + (q.get(term) || 0) * w, 0)])
        .sort((a, b) => b[1] - a[1]);
      const [best, weight] = scores[0];
      const other = scores.find(([k]) => k !== best)[1];
      if (weight < 0.17 || weight - other < 0.025) return -1;
      return best;
    };
  }
  const predict = units.map(train);
  function mergeRanges(list) {
    const out = [];
    for (const [a, b] of list
      .filter(([a, b]) => Number.isFinite(a) && a >= 0 && b > a && Number.isFinite(b))
      .sort((a, b) => a[0] - b[0])) {
      const last = out.at(-1);
      if (last && a <= last[1] + 0.05) last[1] = Math.max(b, last[1]);
      else out.push([a, b]);
    }
    return out;
  }
  const pct = (r) =>
    r?.duration > 0
      ? Math.min(
          100,
          Math.floor(
            (100 * mergeRanges(r.ranges || []).reduce((s, [a, b]) => s + b - a, 0)) / r.duration,
          ),
        )
      : 0;
  function recommend(i, events, work) {
    const last = events.find((e) => e.kind === 'drill' || e.kind === 'quiz');
    if (work?.status === '已退回') return ['按老师的反馈订正', work.feedback, last?.chapter ?? 1];
    if (last && !last.ok)
      return [
        last.kind === 'quiz' ? '再看一次随堂错题' : '这道练习还可以再试一次',
        '你上次选了「' + last.value + '」。' + (last.reason || units[i][last.chapter][2]),
        last.chapter,
      ];
    if (work?.status === '已批改')
      return ['老师已批改，回顾反馈', work.feedback, last?.chapter ?? 1];
    if (work?.status === '待批改')
      return ['已提交，等老师反馈', '试着不用课件，口述一次自己的解题过程。', 1];
    if (last?.ok)
      return [
        '这次答对了，试试独立完成作业',
        '把理由和计算过程写下来，看看能不能把规则用在一个新例子里。',
        last.chapter,
      ];
    return ['先看例题，再做一道练习', units[i][1][1], 1];
  }
  function cuts(i) {
    return units[i].map(([label, hook, body], j) => ({
      label,
      hook,
      body,
      start: [0, 5, 10][j],
      end: [10, 15.3, 21][j],
    }));
  }
  function highlight(markers, duration) {
    if (!Number.isFinite(duration) || duration <= 0) return null;
    const picks = (markers || [])
      .filter((e) => e.time >= 0 && e.time < duration)
      .sort((a, b) => b.rank - a.rank || b.time - a.time);
    const hit = picks[0],
      end = Math.min(duration, (hit?.time ?? duration) + 4);
    return { start: Math.max(0, end - 12), end, reason: hit?.label || '录播结尾' };
  }
  return {
    units,
    chapters,
    shifts,
    drillChapters,
    predict,
    mergeRanges,
    pct,
    recommend,
    cuts,
    highlight,
  };
})();
if (typeof module !== 'undefined') module.exports = Mentor;
