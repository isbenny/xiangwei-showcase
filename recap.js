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
  function mount(i, p, teacher, work) {
    const c = courses[i],
      el = document.createElement('div');
    app.append(el);
    const newer = (obj) => obj.published && obj.draft && obj.published.at < obj.draft.at;
    function lesson(obj, own = false) {
      if (teacher) return obj.draft || sample(i);
      if (!own && obj.published) return obj.published;
      return summarizeSafe(i, obj.draft);
    }
    function summarizeSafe(id, draft) {
      // A learner can always get the extracted version, never the teacher's unpublished edits.
      return draft ? { ...draft, text: draft.original ?? draft.text } : sample(id);
    }
    const initial = read(i);
    let personal = !!newer(initial),
      doc = lesson(initial, personal);
    const docName = '向唯课堂 · ' + c.topic;
    const heading = () =>
      teacher
        ? '教师审阅'
        : personal
          ? '自助整理'
          : read(i).published
            ? '老师已发放'
            : doc.at
              ? '自助整理'
              : '示范笔记';
    const when = (ms) =>
      ms ? new Date(ms).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false }) : '';
    function show() {
      const obj = read(i),
        published = !teacher && !personal && obj.published;
      const [title, why, k] = Mentor.recommend(i, Journey.read(p, i).events, work);
      const focus = doc.focus;
      const dates = doc.at ? when(doc.at) + ' 结课 · ' : '';
      el.innerHTML = `<div class="noteLayout"><section class="notebook">
 <div class="line"><small>向唯课堂　 /　 ${c.title}</small><span class="badge">${heading()}</span></div>
 <h2>${c.topic}</h2><p class="meta">${dates}${esc(doc.sources)}</p>
 ${teacher ? `<label for="classDraft">AI 总结草稿 · 可编辑</label><textarea rows="12" maxlength="2000" id="classDraft">${esc(doc.text)}</textarea>` : `<div class="reading">${esc(doc.text)}</div>`}
 <div class="tools">${teacher ? '<button id="issue" class="btn">发放到本课学员端</button>' : '<button class="btn" id="takeNotes">保存到我的学习记录</button>'}
 <button id="mdNote">下载笔记</button><button id="copyNote">复制笔记</button></div>
 <p class="meta" id="noteStatus" role="status">${teacher ? '本地提取课堂事件并匹配讲义，未识别人声。请核对内容后发放，仅限此浏览器内有课程权限的演示学员。' : published ? '老师于 ' + when(published.issued) + ' 发放。' : '根据课堂事件和示范讲义生成，供自己复习。'}</p>
 </section><aside>
 <section class="nextStep"><small>${teacher ? '讲义依据' : '我的复习建议'}</small><h2>${teacher ? Mentor.units[i][focus][0] : esc(title)}</h2>
 <p>${teacher ? Mentor.units[i][focus][2] : esc(why)}</p>
 <a class="btn" href="#learn/${i}/${teacher ? focus : k}">回看微课 ${Journey.time(Mentor.chapters[teacher ? focus : k])}　↗</a></section>
 <section class="surface noteExtra"><h3>${teacher ? '学员收到什么？' : '复习清单'}</h3>
 ${
   teacher
     ? `<p>学员打开课后笔记即可领取。课堂讨论只保留讲义中匹配到的知识点。个人成绩和复习建议单独展示。</p>
 <a href="#notes/${i}">查看学员端 →</a><a href="#clips/${i}/xhs">用示范讲义制作小红书图文 →</a>`
     : `<a href="#learn/${i}/selftest">回答笔记中的自测题 →</a><a href="#growth/${i}">查看学习记录 →</a>${obj.published ? `<button id="ownNotes">${personal ? (newer(obj) ? '查看上节课发放版' : '查看老师发放版') : '自己整理一份'}</button>` : ''}
 <a href="#notes/${i}/teacher">演示教师审阅 →</a>`
 }</section>
 <section class="surface noteExtra"><h3>示范微课章节</h3>${Mentor.units[i].map((u, j) => `<a href="#learn/${i}/${j}">${Journey.time(Mentor.chapters[j])}　${u[0]} ↗</a>`).join('')}</section>
 </aside></div>`;
      const say = (s) => ($('noteStatus').textContent = s);
      const current = () => (teacher ? $('classDraft').value.trim() : doc.text);
      const full = () =>
        [docName, current(), ...(!teacher ? ['个人复习建议', title, why] : [])].join('\n\n');
      $('mdNote').onclick = () => download('lesson-' + (i + 1) + '-notes.md', '# ' + full());
      $('copyNote').onclick = async () => {
        try {
          await navigator.clipboard.writeText(full());
          say('笔记已复制。');
        } catch {
          say('复制受限，可下载笔记。');
        }
      };
      if (teacher) {
        const publish = $('issue');
        $('classDraft').oninput = () => {
          publish.disabled = false;
          say('已修改，请先复核。修改仅在发放后保存。');
        };
        publish.onclick = () => {
          const text = current(),
            latest = read(i);
          if (!text) return say('请填写课堂笔记。');
          if (
            (latest.draft?.at || 0) !== doc.at ||
            latest.published?.issued !== obj.published?.issued
          )
            return say('本课已有新内容，请复制修改并重新打开核对。');
          const next = { ...doc, original: doc.original ?? doc.text, text };
          const done = write(i, { draft: next, published: { ...next, issued: Date.now() } });
          publish.disabled = true;
          say(
            done ? '已发放 · 学员可在本浏览器的「课后笔记」领取。' : '存储受限，仅当前窗口可领取。',
          );
        };
      } else {
        if ($('ownNotes'))
          $('ownNotes').onclick = () => {
            personal = !personal;
            doc = lesson(read(i), personal);
            show();
          };
        $('takeNotes').onclick = () => {
          Journey.log(p, i, 'notes', { value: c.topic + ' · ' + heading(), record: full() });
          $('takeNotes').disabled = true;
          say('已保存，可在「学习记录」重新下载这份笔记。');
        };
      }
    }
    function refresh(e) {
      if (!teacher && e.key === key(i) && el.isConnected) {
        personal = !!newer(read(i));
        doc = lesson(read(i), personal);
        show();
      }
    }
    window.addEventListener('storage', refresh);
    show();
    return () => window.removeEventListener('storage', refresh);
  }
  return { finish, mount, summarize, exercises, focus: (i) => read(i).draft?.focus };
})();
if (typeof module !== 'undefined') module.exports = Recap;
