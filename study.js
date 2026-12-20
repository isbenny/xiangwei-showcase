// Evidence shared by the classroom, the notebook and the teacher's follow-up list.
const Study = (() => {
  function lines(text) {
    return text
      .replace(/\r/g, '')
      .split(/\n+|(?<=[。！？])\s*/u)
      .map((x) => x.trim())
      .filter((x) => x && !/^\d+$|^WEBVTT$|-->/.test(x));
  }
  function grams(text) {
    const normal = text
      .normalize('NFKC')
      .toLowerCase()
      .replace(/对不上|不相符|不一样|不符/g, '不一致')
      .replace(/核查|核对|查验/g, '检查')
      .replace(/先查/g, '先检查')
      .replace(
        /为什么|怎么|什么|怎样|多少|是否|如何|应该|老师|请问|一个|这个|可以|你能|帮我|课堂笔记/g,
        ' ',
      );
    return new Set(
      (normal.match(/[\p{L}0-9%]+/gu) || []).flatMap((x) =>
        [...x].slice(1).map((c, i) => x[i] + c),
      ),
    );
  }
  function figures(t) {
    return (
      t
        .normalize('NFKC')
        .replace(/(\d),(?=\d{3}\b)/g, '$1')
        .replace(/(\d)\s+%/g, '$1%')
        .match(/\d+(?:\.\d+)?%?/g) || []
    );
  }
  function supported(q, source) {
    const available = new Set(figures(source));
    return figures(q).every((n) => available.has(n));
  }
  function match(query, records) {
    const terms = grams(query);
    if (!terms.size) return -1;
    const counts = records.map(grams);
    const scores = counts
      .map((words, id) => {
        if (!supported(query, records[id])) return { id, score: -1, hits: 0 };
        const common = [...terms].filter((x) => words.has(x));
        const score =
          common.reduce(
            (s, x) =>
              s + 1 + Math.log((counts.length + 1) / (1 + counts.filter((y) => y.has(x)).length)),
            0,
          ) / Math.sqrt(1 + words.size);
        return { id, score, hits: common.length };
      })
      .sort((a, b) => b.score - a.score);
    const first = scores[0];
    return first &&
      first.hits &&
      first.hits / terms.size >= 0.23 &&
      (first.hits >= 2 || terms.size <= 2)
      ? first.id
      : -1;
  }
  // Select salient source sentences. Prefer new concepts when two candidates contain similar text.
  function extract(records) {
    const ranked = records.map((text, k) => ({ text, k, words: grams(text) }));
    const chosen = [];
    while (chosen.length < 3 && ranked.length) {
      function score(a) {
        let value =
          Math.min(42, a.text.length) / 30 +
          Number(
            /关键|要点|注意|因此|先|一定|必须|重点|不能|因为|需要|所以|应当|区别|=/.test(a.text),
          ) +
          (a.k === 0 ? 0.28 : 0);
        for (const b of chosen) {
          const overlap =
            [...a.words].filter((x) => b.words.has(x)).length /
            Math.max(1, Math.min(a.words.size, b.words.size));
          value -= overlap * 3;
        }
        return value;
      }
      ranked.sort((a, b) => score(b) - score(a) || a.k - b.k);
      const item = ranked.shift();
      if (score(item) > 0) chosen.push(item);
    }
    return chosen
      .sort((a, b) => a.k - b.k)
      .map(({ text, k }) => ({ source: k + 1, title: '要点 ' + (k + 1), body: text }));
  }
  async function ai(records, question, signal, mode = 'notes') {
    if (!window.localNotebook) throw Error('static');
    const r = await fetch('/note', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Lesson': 'notebook' },
      body: JSON.stringify({ lines: records, question, mode }),
      signal,
    });
    if (!r.ok) throw Error('model');
    return (await r.json()).items;
  }
  function pendingPlan(events) {
    const task = events.find((e) => e.kind === 'plan');
    return task && !events.some((e) => e.kind === 'drill' && e.task === task.id && e.ok)
      ? task
      : null;
  }
  function progress(events, work) {
    const last = events.find((e) => ['quiz', 'drill'].includes(e.kind));
    const task = events.find((e) => e.kind === 'plan');
    const answer = task && events.find((e) => e.kind === 'drill' && e.task === task.id);
    if (work?.status === '已退回')
      return {
        code: 'returned',
        label: '待重交',
        reason: work.feedback,
        link: 'learn',
        chapter: last?.chapter ?? 1,
      };
    if (work?.status === '待批改')
      return {
        code: 'review',
        label: '待批改',
        reason: '学员已提交作业，等待老师反馈。',
        link: 'review',
      };
    if (last && !last.ok && (!task || last.at > task.at || answer))
      return {
        code: 'wrong',
        label: '需要巩固',
        reason: '上一次选择了「' + last.value + '」',
        chapter: last.chapter,
      };
    if (task && !answer?.ok)
      return { code: 'sent', label: '待复练', reason: task.value, chapter: task.chapter };
    if (answer?.ok && last === answer)
      return {
        code: 'done',
        label: '复练通过',
        reason: task.from ? '原题 ' + task.from + ' → 新题 ' + answer.value : task.value,
        chapter: task.chapter,
      };
    if (last?.ok)
      return {
        code: 'ok',
        label: '最近答对',
        reason: '可继续完成课后作业。',
        chapter: last.chapter,
      };
    return { code: 'empty', label: '待观察', reason: '还没有答题记录。' };
  }
  function addMark(p, i, origin) {
    const chapter = origin.chapter;
    const saved = Journey.read(p, i).marks || [];
    const match = saved.find(
      (x) =>
        !x.done &&
        x.source === origin.source &&
        x.session === origin.session &&
        Math.abs(x.pos - origin.pos) < 1 &&
        x.chapter === chapter &&
        x.text === origin.text,
    );
    if (match) {
      note('这里已标记，可在课堂笔记中回看。');
      return match;
    }
    const mark = {
      ...origin,
      at: Date.now(),
      id: crypto.getRandomValues(new Uint32Array(2)).join('-'),
    };
    Journey.edit(p, i, (s) => {
      (s.marks ??= []).unshift(mark);
    });
    Journey.log(p, i, 'pin', { value: origin.label + ' · ' + Journey.time(origin.pos), chapter });
    note('已记到「课堂笔记 · 我的标记」');
    return mark;
  }
  function playback(mark, recordings) {
    if (mark.source === 'sample') return { index: 0, time: mark.pos };
    const stamp = mark.session + mark.pos * 1000;
    const idx = recordings.findIndex((r) =>
      mark.source === 'live'
        ? r.session === mark.session && stamp >= r.time && stamp < r.time + r.duration * 1000
        : r.time === mark.session,
    );
    if (idx < 0) return null;
    return {
      index: idx + 1,
      time: mark.source === 'live' ? (stamp - recordings[idx].time) / 1000 : mark.pos,
    };
  }
  function capture(button, p, i, origin) {
    button.onclick = () => {
      const m = origin();
      addMark(p, typeof i === 'function' ? i() : i, {
        ...m,
        text: '',
        label: m.label || '这里没听懂',
      });
    };
  }
  return {
    lines,
    supported,
    pendingPlan,
    match,
    extract,
    ai,
    progress,
    addMark,
    playback,
    capture,
  };
})();
if (typeof module !== 'undefined') module.exports = Study;
