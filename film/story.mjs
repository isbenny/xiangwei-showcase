import { topics, topicDraft } from './topics.mjs';
export const series = [
  {
    id: 'assembly',
    title: '轴套已经同心，怎么还能滑？',
    subject: 'SolidWorks · 装配',
    theme: 'night',
    scenes: [
      ['轴套为什么还能滑？', '明明加了同心配合，拖一下轴套，怎么还能来回滑？'],
      ['先看圆柱面', '看这里。选中轴的外圆和轴套的内孔，加上同心配合。'],
      ['还剩两个自由度', '这时候，两条轴线重合了。轴套还能沿轴移动，也能绕轴转动。'],
      ['端面贴合轴肩', '要让轴套靠住轴肩，就选中这两个端面，再加一个重合配合。'],
      ['拖动检查', '再拖一次。轴向移动被限制了，绕轴转动还保留着。'],
      ['如果还要止转呢？', '如果设计要求它也不能转，你会怎么做？点进主页，下载这套零件，自己装一次。'],
    ],
  },
  {
    id: 'drawing',
    title: '孔径都标了，为什么还要退图？',
    subject: '机械制图 · 出图检查',
    theme: 'jade',
    scenes: [
      ['这张图漏了什么？', '四个通孔，直径都标了。加工师傅为什么还要把图退回来？'],
      ['已知尺寸', '安装板长一百二十毫米，宽八十毫米。四个通孔，直径都是八毫米。'],
      ['孔心在哪儿？', '只有孔径，没有孔心位置。同样四个孔，可以画出完全不同的两块板。'],
      ['先定水平方向', '看这个示例。从左边量，两列孔心分别在十五和一百零五毫米处。'],
      ['再定竖直方向', '再从底边量，两排孔心分别是十五和六十五毫米。这样，孔心才定下来了。'],
      ['再查一遍图', '正式出图，还要按设计要求检查板厚和公差。点进主页，下载练习图，自己标一遍。'],
    ],
  },
  {
    id: 'bom',
    title: '三座工位，到底备多少螺钉？',
    subject: '非标设计 · BOM',
    theme: 'ink',
    scenes: [
      ['清单上只有四颗？', '物料清单里写了四颗螺钉，装一台设备却要二十四颗。差在哪儿？'],
      ['先看单套用量', '这是一个简化的装配案例。一套夹具，需要四颗这种螺钉。'],
      ['从夹具到工位', '每座工位用两套相同的夹具。所以一座工位，就要用八颗。'],
      ['从工位到整机', '一台设备，有三座这样的工位。三乘二，再乘四。一共二十四颗。'],
      ['先辨认清单层级', '如果拿到的已经是整机汇总数量，就不要再乘一次。备件也要单独核对。'],
      ['换一组数量', '如果只增加一套夹具，又该领多少颗？点进主页，下载清单，试着改一遍。'],
    ],
  },
];
export const transcript =
  '面试官问，你在设备项目里负责哪一段？只说参与整机设计，很难看出你的能力。以手机中框夹具为例，先说你负责定位方案。再讲你怎样核对工件公差，最后拿试装记录，说明你验证了什么。';
export const lessonPages = [
  '项目面试，怎么讲手机中框夹具？',
  '先说明你负责的定位方案，以及必须满足的装配要求。',
  '再用试装记录说明验证过程，明确哪些是你亲自完成的。',
];
export const common = [
  '这道机械设计面试题，你会怎么答？',
  '先别急着看答案，试着自己想一想。',
  '这一步，最容易被忽略。',
  '想看完整讲解，点进主页，来试听这节课。',
  '先收藏这段，跟着老师再练一次。',
  '你是怎么想的？把答案留在评论区。',
  ...lessonPages.map((s) => s.replace(/[。？]/g, '')),
  '机械面试，只说做过整机？试试这样回答。',
  '点进主页，领取机械项目面试提纲，拿自己的项目练一遍。',
];
common.push(...topics.flatMap((row) => row.slice(2, 6)));
export const clean = (s) =>
  String(s || '')
    .replace(/[\u0000-\u001f\s]+/g, ' ')
    .trim();
export const short = (s, n = 14) =>
  [...clean(s)]
    .slice(0, n)
    .join('')
    .replace(/[，。！？；：、,.!?:;]+$/g, '');
function headline(text, n = 14) {
  const phrase = clean(text).split(/[。！？!?；;]/)[0] || text;
  if (phrase.length <= n) return short(phrase, n);
  const clauses = phrase.split(/[，,:：]/);
  return short(clauses.find((x) => x.length >= 4 && x.length <= n) || phrase, n);
}
export function parts(s, max = 44) {
  const a = String(s)
    .replace(/\r/g, '')
    .split(/\n+|(?<=[。！？!?；;])/u)
    .map(clean)
    .filter(Boolean);
  const all = [];
  for (let x of a) {
    while ([...x].length > max) {
      const head = [...x].slice(0, max).join('');
      const p = Math.max(head.lastIndexOf('，'), head.lastIndexOf('、'), head.lastIndexOf(' '));
      const n = p >= max / 2 ? p + 1 : head.length;
      all.push(x.slice(0, n));
      x = x.slice(n).trim();
    }
    if (x) all.push(x);
  }
  return all;
}
export function preset(n) {
  const p = series[n];
  return { ...p, scenes: p.scenes.map(([title, text], i) => ({ title, text, art: p.id, shot: i })) };
}
export function make(type, raw, hook, cta, slides = []) {
  const media = ['talk', 'record'].includes(type);
  if (!media && !slides.length && !clean(raw)) throw Error('请先填写内容或导入课件。');
  if (type === 'idea') {
    const row = topics.find((x) => x[1] === clean(raw));
    if (row) return topicDraft(row);
    let known = series.findIndex((p) => p.title === clean(raw));
    if (known < 0 && raw.length < 28) {
      if (/轴套/.test(raw) && /同心|滑|移动/.test(raw)) known = 0;
      else if (/孔位|孔心/.test(raw) && /标注|漏标/.test(raw)) known = 1;
      else if (/BOM/i.test(raw) && /螺钉|整机用量/.test(raw)) known = 2;
    }
    if (known >= 0) {
      const p = preset(known);
      if (hook) p.scenes[0].text = hook;
      if (cta) p.scenes.at(-1).text = cta;
      return p;
    }
  }
  const sentences = parts(raw);
  let body = [];
  if (media) body = [{ title: headline(raw) || '课堂原声', text: clean(raw), source: true }];
  else if (slides.length)
    body = slides.map((x, k) => ({
      title: short(x.title || x.text, 14) || '课件第 ' + (k + 1) + ' 页',
      text: short(x.text, 54) || '请看这一页的示意图。',
      slide: k,
    }));
  else {
    for (const text of sentences) {
      let last = body.at(-1);
      if (last && last.text.length + text.length <= 35) last.text += text;
      else body.push({ title: headline(text), text });
    }
    if (body.length > 10) throw Error('脚本较长，请先选取一个知识点，最多 10 个正文分镜。');
  }
  if (type === 'idea' && body.length === 1) {
    const fact = short(raw, 68),
      pair = fact.match(/^(.{2,16}?)(是指|等于|就是|指的是|是|取决于|等同于|意味着)(.+)$/);
    if (/面试|简历/.test(raw) && /介绍|项目|经历/.test(raw)) {
      body = [
        { title: '先说职责', text: '把参与设备开发，换成自己负责的具体模组和交付图纸。' },
        { title: '给出判断依据', text: '例如，你为什么选这种定位方式？有哪些公差会影响试装？' },
        { title: '用记录收尾', text: '用试装记录说明你验证了什么。只写自己参与过的环节。' },
      ];
    } else if (/气缸|气动/.test(raw) && /选型|怎么选/.test(raw)) {
      body = [
        { title: '先看负载', text: '确认动作方向、负载和运动阻力，区分推程和回程。' },
        { title: '再看工况', text: '按可用工作压力、行程和节拍，结合厂商样本复核条件。' },
        { title: '别漏掉安装', text: '最后检查安装空间、导向和缓冲要求，记录仍需验证的工况。' },
      ];
    } else if (/谈薪|人才推荐/.test(raw)) {
      body = [
        { title: '匹配岗位职责', text: '先确认这个岗位负责单个模组，还是从方案到整机交付。' },
        { title: '准备项目证据', text: '用你负责过的图纸、物料清单和试装记录，说明能独立交付哪些工作。' },
        { title: '核对条件', text: '再确认出差、调试和薪酬构成。涉及客户资料时先做脱敏。' },
      ];
    } else if (pair && !/[？?]/.test(raw)) {
      body = [
        { title: pair[1], text: '先想一想，' + pair[1] + '，你会怎么向面试官解释？' },
        { title: short(pair[3]), text: fact + '。' },
        { title: '合上笔记，试着复述', text: '现在，请用自己的话说一遍，再举一个实际案例。' },
      ];
    } else if (/[？?]$/.test(raw.trim())) {
      body = [
        { title: '先写下你的猜想', text: fact + '？' },
        { title: '带着问题观察', text: '先写下你的猜想，再找一个能验证它的例子。' },
      ];
    } else body.push({ title: '记住关键词', text: '遮住屏幕，试着把刚才这句话完整地说出来。' });
  }
  const title = headline(slides[0]?.title || raw || '老师的课堂精讲', 18);
  return {
    title,
    subject: media ? '课堂实录' : '知识精讲',
    theme: 'night',
    scenes: [
      { title: short(title, 14), text: hook || common[0] },
      ...body,
      { title: '和老师一起练', text: cta || common[3] },
    ],
  };
}
export function timing(scenes) {
  let total = 0;
  return scenes.map((s, index) => {
    const from = total;
    total += s.duration;
    return { ...s, index, from, to: total };
  });
}
export function captionLines(text, max = 13) {
  const lines = [];
  for (const x of parts(text, 64)
    .flatMap((x) => x.split(/[，。！？；,!?：、]/))
    .map(clean)
    .filter(Boolean)) {
    const a = [...x],
      len = Math.ceil(a.length / Math.ceil(a.length / max));
    for (let k = 0; k < a.length; k += len) lines.push(a.slice(k, k + len).join(''));
  }
  return lines;
}
export function subs(shots) {
  return shots.flatMap((s) => {
    const a = captionLines(s.text);
    const w = a.reduce((v, l) => v + l.length + 1, 0);
    let pos = 0;
    return a.map((line) => {
      const start = s.from + (s.duration * pos) / w;
      pos += line.length + 1;
      return { start, end: s.from + (s.duration * pos) / w, line };
    });
  });
}
export function srt(shots) {
  const clock = (t) => new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace('.', ',');
  return subs(shots)
    .map(({ start, end, line }, i) => [i + 1, clock(start) + ' --> ' + clock(end), line, ''].join('\n'))
    .join('\n');
}
export function attribution(account, batch, course) {
  const url = new URL('https://isbenny.github.io/xiangwei-showcase/film/trial.html');
  url.searchParams.set('utm_source', account.net);
  url.searchParams.set('utm_medium', 'video');
  url.searchParams.set('utm_content', account.id);
  url.searchParams.set('utm_campaign', batch);
  if (['assembly', 'drawing', 'bom', 'interview'].includes(course)) url.searchParams.set('lesson', course);
  return url.href;
}
