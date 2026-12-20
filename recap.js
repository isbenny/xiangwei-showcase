// Rank evidence from local classroom events, then select sentences from the course material.
// Never persist names, raw questions, grades or free-form discussion in the lesson digest.
const Recap = (() => {
  const storage = new Map();
  const key = (i) => 'xw-classnotes-v1-' + i;
  function read(i) {
    const k = key(i);
    if (storage.has(k)) return storage.get(k);
    try {
      return JSON.parse(localStorage.getItem(k)) || {};
    } catch {
      return {};
    }
  }
  function write(i, obj) {
    const k = key(i);
    try {
      localStorage.setItem(k, JSON.stringify(obj));
      storage.delete(k);
      return true;
    } catch {
      storage.set(k, obj);
      return false;
    }
  }
  function summarize(i, course, state, model) {
    const marks = [0, 0, 0],
      questions = new Set(),
      pages = new Set();
    if (state) {
      pages.add(state.firstPage ?? 0);
      for (const [, label] of state.events) {
        const m = label.match(/^讲义第 ([1-3]) 页$/);
        if (m) pages.add(+m[1] - 1);
      }
      for (const msg of state.chat) {
        if (msg.from !== '学员') continue;
        const k = model.predict[i](msg.t);
        if (k !== -1) {
          marks[k] += 3;
          questions.add(k);
        }
      }
      if (state.quiz !== 'off') marks[model.shifts[i][course.answer]] += 2;
      if (state.picked >= 0 && state.picked !== course.answer)
        marks[model.shifts[i][state.picked]] += 6;
      for (const page of pages) marks[page]++;
    }
    const order = [0, 1, 2].sort((a, b) => marks[b] - marks[a] || a - b);
    const focus = state ? order[0] : 1,
      unit = model.units[i][focus];
    const sources = state
      ? [
          '讲义 ' + [...pages].map((x) => x + 1).join('、') + ' 页',
          state.quiz !== 'off' ? '随堂测验' : '',
          questions.size ? '提问匹配 ' + questions.size + ' 个知识点' : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : '示范微课 · 课程讲义';
    const lines = ['本节重点　' + unit[0], unit[2]];
    if (state) {
      const covered = [...pages].map(
        (k) => [course.topic, course.values.join(' / '), course.formula][k],
      );
      lines.push('', '课堂回顾', covered.join('　→　'));
      if (state.quiz !== 'off')
        lines.push(
          '',
          '随堂题　' + course.question,
          '答案　' + course.options[course.answer] + '。' + course.explain,
        );
      if (state.picked >= 0 && state.picked !== course.answer)
        lines.push(
          '易错提醒　' +
            [
              '先确认要统计全部访客，还是只统计咨询者。',
              '核实凭证和故障类型后再判断如何处理。',
              '用算出的函数值核对代入过程，注意最后的常数项。',
            ][i],
        );
      for (const k of questions) {
        const [label, q, a] = model.units[i][k];
        lines.push('', '课堂答疑　' + q, k === focus ? '见上方「' + label + '」。' : a);
      }
    } else {
      lines.push('', '例题　' + course.question, course.explain);
    }
    lines.push('', '课后自测', exercises[i].save, exercises[i].hint);
    return { text: lines.join('\n'), focus, sources, at: state?.stop || 0 };
  }
  const exercises = [
    {
      save: '400 人访问，80 人咨询，32 人购买。全站成交率是多少？',
      hint: '先写出分母，再计算百分比。',
      solution: '32 ÷ 400 = 8%。分母是全部访客。',
      options: ['40%', '8%', '20%'],
      answer: 1,
    },
    {
      save: '客户已经提供订单截图，但看不清设备序列号，你会怎么回复？',
      hint: '分清已经拿到和仍需补充的材料。',
      solution: '保留订单截图，请客户补拍清晰的序列号，再核对设备。',
      options: ['请补拍序列号', '直接换新', '直接拒保'],
      answer: 0,
    },
    {
      save: '若 y = 2x + 1，x 从 4 增至 7，y 增加多少？',
      hint: '注意题目问的是增量。',
      solution: 'x 增加 3，y 增加 2 × 3 = 6。',
      options: ['3', '15', '6'],
      answer: 2,
    },
  ];
  const sample = (i) => summarize(i, courses[i], null, Mentor);
  function finish(state) {
    const i = state.course,
      doc = summarize(i, courses[i], state, Mentor);
    const old = read(i);
    write(i, { ...old, draft: doc });
    return doc.focus;
  }
  return {
    finish,
    read,
    write,
    key,
    sample,
    summarize,
    exercises,
    focus: (i) => read(i).draft?.focus,
  };
})();
if (typeof module !== 'undefined') module.exports = Recap;
