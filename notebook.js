const Notebook = (() => {
  const goals = [
    ['区分周长和面积。', '沿围栏走一圈，量的是周长。把草坪铺满，算的是面积。', '长', '宽', '面积'],
    [
      '先把故障和凭证对应起来。',
      '记录现象，补齐资料，核实保修范围后再给出处理意见。',
      '描述',
      '凭证',
      '核实',
    ],
    [
      '先分清函数值和变化量。',
      '求函数值要代入原式，求增量只看斜率和自变量的变化。',
      '读表',
      '增量',
      '代入',
    ],
  ];
  const hint = [
    ['算周长为什么要乘 2？', '周长和面积有什么区别？'],
    ['没有序列号怎么办？', '可以直接承诺免费换新吗？'],
    ['x 增加 1，y 怎么变？', 'x 等于 4 时，y 是多少？'],
  ];
  const analogies = [
    [
      '把花圃想象成一本书的封面。上边和下边一样长，左边和右边也一样长。',
      '从一个角沿边走到对角，只走了一半。沿另外两条边回到起点，才是完整的一圈。',
      '围栏像一根绳子，拉直量多少米。草皮像一块地毯，要看能放下多少块一平方米的方格。',
    ],
    [
      '先写清设备和看到的现象。花屏是症状，故障原因还要检测。',
      '订单回答「买了什么」，序列号回答「眼前是哪一台」。两者核对后才能处理。',
      '凭证齐全只是查清设备身份。还要确认故障和政策，才能决定如何处理。',
    ],
    [
      '把表格每一列看成一对坐标。比较相邻两列，看看每向右走一步，上升了多少。',
      '把直线想成楼梯，横着走一步，竖着就上两级。起点在哪里不影响上升幅度。',
      '先把括号写出来，y = 2 × (4) + 1。乘法给出 8，再加上起点的 1。',
    ],
  ];
  const quick = [
    {
      save: '操场旁的草地长 8 米、宽 3 米，四周装护栏，需要多少米？',
      options: ['24 米', '22 米', '11 米'],
      answer: 1,
      solution: '（8 ＋ 3）× 2 ＝ 22 米。两条长加两条宽。',
      hint: '把两条长和两条宽都算上。',
    },
    {
      save: '用户补齐了序列号和购买凭证，接下来做什么？',
      options: ['核对保修与故障', '直接换新', '直接拒保'],
      answer: 0,
      solution: '资料齐全后还需查询保修范围，核对故障类型。',
      hint: '材料齐全能直接决定如何赔付吗？',
    },
    {
      save: 'y = 2x + 1，x 从 2 增至 6。y 增加多少？',
      options: ['4', '13', '8'],
      answer: 2,
      solution: 'x 多了 4，y 增加 2 × 4 = 8。13 是最后的函数值。',
      hint: '注意区分函数值和增量。',
    },
  ];
  const icon = `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M10 2C9 9 7 10 1 11c6 1 8 3 9 10 1-7 3-9 9-10-6-1-8-2-9-9M19 1l-1 3-3 1 3 1 1 3 1-3 3-1-3-1M19 15l-1 3-3 1 3 1 1 3 1-3 3-1-3-1"/></svg>`;
  const label = () => (window.localNotebook ? '本机千问 · 4B' : '讲义检索');
  const link = (i, k) =>
    `<a class="nbCue" href="#learn/${i}/${k}"><svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1 11 6 2 11Z" fill="currentColor"/></svg>${Journey.time(Mentor.chapters[k])}</a>`;
  const stamp = (ms) =>
    new Date(ms).toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  function tools(i, save) {
    return `<div class="tools nbExport">${save ? '<button class="btn" id="takeNotes">保存到学习记录</button>' : ''}<button id="mdNote">下载笔记</button><button id="copyNote">复制</button><button id="printNote">打印 / PDF</button></div>`;
  }
  function bindTools(p, i, full, feedback) {
    $('mdNote').onclick = () => download('classroom-' + (i + 1) + '.md', full());
    $('copyNote').onclick = async () => {
      try {
        await navigator.clipboard.writeText(full());
        note('课堂笔记已复制。');
      } catch {
        note('无法复制，请下载笔记。');
      }
    };
    $('printNote').onclick = () => {
      const copy = document.createElement('div');
      copy.className = 'nbPrint';
      copy.textContent = full().replace(/^#+ /gm, '');
      document.body.append(copy);
      window.print();
      copy.remove();
    };
    if ($('takeNotes'))
      $('takeNotes').onclick = () => {
        Journey.log(p, i, 'notes', { value: courses[i].topic, record: full() });
        feedback('已保存，可在学习记录中下载。');
      };
  }
  function modelRequest(target, records, q, controller, message) {
    const cancel = new AbortController();
    const skip = document.createElement('button');
    skip.textContent = '立即用原文';
    skip.type = 'button';
    skip.className = 'nbPlain';
    target.textContent = message + ' ';
    target.append(skip);
    skip.onclick = () => cancel.abort();
    const stop = () => cancel.abort();
    controller.signal.addEventListener('abort', stop, { once: true });
    return Study.ai(records, q, cancel.signal).finally(() => {
      skip.remove();
      controller.signal.removeEventListener('abort', stop);
    });
  }
  function mount(i, p, teacher, work) {
    const host = document.createElement('div');
    host.className = 'nb';
    app.append(host);
    const controller = new AbortController();
    if (teacher) return editor(host, i, p, controller);
    const c = courses[i],
      units = Mentor.units[i],
      goal = goals[i];
    const data = () => Journey.read(p, i);
    const progress = () => Study.progress(data().events, work);
    const share = () => Recap.read(i).published;
    const latest = () => Recap.read(i).draft;
    const info = () => latest() || Recap.sample(i);
    const marks = () => data().marks || [];
    const userVersion = () => info().original ?? info().text;
    const sections = () =>
      units
        .map(([title, , text], j) => `${Journey.time(Mentor.chapters[j])}  ${title}\n${text}`)
        .join('\n\n');
    let pane = location.hash.endsWith('/marks')
      ? 'marks'
      : share() && share().at === info().at
        ? 'published'
        : 'guide';
    let answer = '',
      quizIndex =
        Study.pendingPlan(data().events)?.question ??
        Number(
          data().events.find((e) => e.kind === 'drill' && Number.isInteger(e.question))
            ?.question === 0,
        );
    const marksText = () =>
      marks()
        .map(
          (m) =>
            `- ${m.done ? '已解决' : '待复习'} · ${m.label} · ${Journey.time(m.pos)}  ${m.text}`,
        )
        .join('\n');
    const full = () =>
      [
        '# ' + c.topic,
        '## 学习目标',
        goal[1],
        '## 示范微课速记',
        sections(),
        '## ' + (share() ? '老师发放版' : '课堂摘要'),
        share() ? share().text : userVersion(),
        '## 我的标记',
        marksText() || '暂无',
        '## 下一步',
        Mentor.recommend(i, data().events, work)[1],
        ...(answer ? ['## 最近一次答疑', answer] : []),
      ].join('\n\n');
    host.innerHTML = `<main class="nbPaper">
 <div class="nbHero"><div class="nbBook"><span class="nbSource">${icon} 课堂速览　/　${c.title}</span><h2>${c.topic}</h2><p>${goal[1]}</p></div>
 <div class="nbDiagram">${c.values.map((v, j) => `<div><span>${c.labels[j]}</span><strong>${v}</strong></div>`).join('')}</div></div>
 <div class="nbTabs"><button data-pane="guide">知识脉络</button><button data-pane="published">课堂讲义</button><button data-pane="marks">我的标记 <span id="nbCount"></span></button></div>
 <div id="nbPage"></div>
 ${tools(i, true)}<small id="nbState" role="status"></small>
 </main>
 <aside class="nbAside">
 <section class="nbCard nbTutor"><div class="nbLine"><h3>${icon} AI 随堂助教</h3><small>${label()}</small></div>
 <p>选一个问题，或用自己的话提问。</p>
 <div class="nbPrompts">${hint[i].map((q) => `<button>${q}</button>`).join('')}</div>
 <form id="nbAsk"><input aria-label="向笔记提问" maxlength="120" placeholder="问讲义里的内容…" required><button class="btn">提问</button></form>
 <div id="nbAnswer" aria-live="polite"></div></section>
 <section class="nbCard" id="nbQuiz"></section>
 <div class="nbLinks"><a href="#growth/${i}">学习记录 ↗</a><a href="#notes/${i}/teacher">教师备课 ↗</a></div>
 </aside>`;
    const feedback = (msg) => ($('nbState').textContent = msg);
    bindTools(p, i, full, feedback);
    function guide() {
      const focus = progress(),
        last = data().events.find((e) => e.kind === 'question' && Number.isInteger(e.chapter));
      const selected = focus.chapter ?? last?.chapter ?? info().focus;
      const why =
        focus.code === 'wrong'
          ? '上次答错'
          : focus.code === 'sent'
            ? '老师推荐'
            : focus.code === 'done'
              ? '复练通过'
              : focus.code === 'ok'
                ? '上次答对'
                : last
                  ? '最近提问'
                  : '本课重点';
      return `<div class="nbLine"><b>示范微课 · 3 个知识点</b><small>点击时间回看讲解</small></div>
 <div class="nbPath">${units
   .map(
     (
       [title, , body],
       j,
     ) => `<div class="nbRow">${link(i, j)}<div><div class="nbLine"><h3>${title} ${j === selected ? `<em>${why}</em>` : ''}</h3><button class="nbPlain" data-mark="${j}">＋ 标记</button></div><p>${body}</p>
 <details><summary>换个说法</summary><p>${analogies[i][j]}</p></details></div></div>`,
   )
   .join('')}</div>`;
    }
    function published() {
      const doc = share();
      const old = doc && doc.at !== info().at;
      return `<div class="nbLine"><b>${doc ? (old ? '上节 · 老师发放版' : '老师发放版') : '个人整理版'}</b><small>${doc ? stamp(doc.issued) + ' 发放' : esc(info().sources)}</small></div><div class="nbReading">${esc(doc?.text || userVersion())}</div>
 ${doc ? `<details><summary>查看${old ? '最新课堂' : '个人'}整理版</summary><div class="nbReading">${esc(userVersion())}</div></details>` : ''}`;
    }
    function markList() {
      return `<form id="nbJot"><input required maxlength="160" aria-label="我的随堂笔记" placeholder="记下要点，或写下想问的问题"><button>记一笔</button></form>
 ${
   marks()
     .map(
       (
         m,
       ) => `<div class="nbMark"><div class="nbLine"><strong>${esc(m.label)}</strong><small>${stamp(m.at)}</small></div><p>${esc(m.text || units[m.chapter]?.[2] || '回顾这段课堂内容，写下还不理解的地方。')}</p>
 <div class="tools">${m.source !== 'text' ? `<a href="#learn/${i}/pin-${m.id}">${Journey.time(m.pos)} 回看标记</a>` : ''}
 ${m.done ? '<em>已解决</em>' : `<button data-done="${m.id}">标为已解决</button>`}</div></div>`,
     )
     .join('') ||
   `<p class="nbBlank">直播签到或看录播时点「这里没听懂」，就能在这里找回当时的位置。</p>`
 }`;
    }
    function show() {
      const publishedTab = host.querySelector('[data-pane=published]');
      publishedTab.textContent = share() ? '老师讲义' : '课堂摘要';
      $('nbCount').textContent = marks().filter((m) => !m.done).length;
      host
        .querySelectorAll('[data-pane]')
        .forEach((b) => b.setAttribute('aria-pressed', b.dataset.pane === pane));
      $('nbPage').innerHTML =
        pane === 'guide' ? guide() : pane === 'marks' ? markList() : published();
      host.querySelectorAll('[data-mark]').forEach(
        (b) =>
          (b.onclick = () => {
            const j = +b.dataset.mark;
            Study.addMark(p, i, {
              source: 'sample',
              session: 0,
              pos: Mentor.chapters[j],
              chapter: j,
              label: units[j][0],
              text: units[j][2],
            });
            $('nbCount').textContent = marks().filter((m) => !m.done).length;
            b.textContent = '已标记';
          }),
      );
      if ($('nbJot'))
        $('nbJot').onsubmit = (e) => {
          e.preventDefault();
          const t = e.target.elements[0].value.trim();
          if (!t) return;
          Study.addMark(p, i, {
            source: 'text',
            session: 0,
            pos: 0,
            label: '随堂记录',
            text: t,
            chapter: null,
          });
          show();
        };
      host.querySelectorAll('[data-done]').forEach(
        (b) =>
          (b.onclick = () => {
            Journey.edit(p, i, (s) => {
              const m = s.marks?.find((x) => x.id === b.dataset.done);
              if (m) m.done = true;
            });
            Journey.log(p, i, 'resolved', { value: '已解决一处标记' });
            show();
          }),
      );
    }
    host.querySelectorAll('[data-pane]').forEach(
      (b) =>
        (b.onclick = () => {
          pane = b.dataset.pane;
          show();
        }),
    );
    function quiz() {
      const s = progress(),
        task = Study.pendingPlan(data().events),
        pending = !!task;
      const item = quizIndex ? quick[i] : Recap.exercises[i];
      $('nbQuiz').innerHTML =
        `<div class="nbLine"><h3>${pending ? '老师布置的复练' : '随堂自测'}</h3><small>${s.code === 'done' ? '复练已通过' : '先做再看解析'}</small></div>
 ${pending ? `<p class="nbAlert">${esc(task.value)}　${link(i, task.chapter)}</p>` : work?.status === '已退回' ? `<p class="nbAlert">${esc(work.feedback)} <a href="#learn/${i}">修改作业 ↗</a></p>` : ''}
 <p>${item.save}</p><div class="nbOpts">${item.options.map((x, k) => `<button data-pick="${k}">${x}</button>`).join('')}</div>
 <div id="nbExplain" role="status"><details><summary>给我一点提示</summary>${item.hint}</details></div>`;
      host.querySelectorAll('[data-pick]').forEach(
        (b) =>
          (b.onclick = () => {
            const pick = +b.dataset.pick,
              ok = pick === item.answer,
              j = quizIndex && i === 2 && pick === 1 ? 2 : Mentor.drillChapters[i][pick];
            Journey.log(p, i, 'drill', {
              value: item.options[pick],
              ok,
              chapter: j,
              reason: item.solution,
              question: quizIndex,
              ...(pending ? { task: task.id } : {}),
            });
            host.querySelectorAll('[data-pick]').forEach((x) => {
              x.disabled = true;
              x.classList.toggle('nbRight', +x.dataset.pick === item.answer);
              x.classList.toggle('nbWrong', !ok && x === b);
            });
            $('nbExplain').innerHTML =
              `<p><b>${ok ? (pending ? '复练通过，老师可查看结果。' : '答对了。') : '再看一下这一步。'}</b>${item.solution}</p><div class="nbLine">${link(i, j)}<button class="nbPlain" id="newQuiz">换一道练习 →</button></div>`;
            $('newQuiz').onclick = () => {
              quizIndex = 1 - quizIndex;
              quiz();
            };
            if (pane === 'guide') show();
          }),
      );
    }
    const ask = $('nbAsk'),
      box = $('nbAnswer');
    host.querySelectorAll('.nbPrompts button').forEach(
      (b) =>
        (b.onclick = () => {
          ask.elements[0].value = b.textContent;
          ask.requestSubmit();
        }),
    );
    ask.onsubmit = async (e) => {
      e.preventDefault();
      const q = ask.elements[0].value.trim();
      if (!q || ask.elements[1].disabled) return;
      const own = share()?.text || userVersion();
      const refs = [...units.map((u) => u[0] + '。' + u[2]), ...Study.lines(own)].slice(0, 65);
      let k = Mentor.predict[i](q),
        text = '',
        mode = '讲义检索';
      if (k < 0 || !Study.supported(q, refs[k])) k = Study.match(q, refs);
      if (window.localNotebook && k >= 0) {
        ask.elements[1].disabled = true;
        try {
          const [result] = await modelRequest(
            box,
            [refs[k]],
            q,
            controller,
            '千问正在对照课堂材料…',
          );
          if (result) {
            text = result.body;
            mode = '千问 · 本机生成';
          }
        } catch {
          mode = '本次使用讲义检索';
        }
        if (controller.signal.aborted) return;
        ask.elements[1].disabled = false;
      }
      if (k < 0 || !refs[k]) {
        box.innerHTML =
          '<p>讲义里没有找到可靠答案。可以把这个问题存入自己的标记。</p><button id="keepQuestion">记为疑问</button>';
        $('keepQuestion').onclick = () => {
          Study.addMark(p, i, {
            source: 'text',
            session: 0,
            pos: 0,
            label: '待解答',
            text: q,
            chapter: null,
          });
          pane = 'marks';
          show();
        };
        return;
      }
      const topic = k < 3 ? units[k][0] : '课堂讲义';
      Journey.log(p, i, 'question', { value: topic, chapter: k < 3 ? k : null });
      const result = text || (k < 3 ? units[k][2] : refs[k]);
      answer = q + '\n' + result + '\n依据　' + refs[k];
      box.innerHTML = `<p><b>${esc(topic)}</b><br>${esc(result)}</p>${text ? `<details open><summary>核对原文</summary>${esc(refs[k])}</details>` : ''}<div class="nbLine"><small>${mode}</small>${k < 3 ? link(i, k) : '<button class="nbPlain" id="openSource">看讲义</button>'}</div><button id="holdAnswer" class="nbPlain">＋ 收进我的标记</button>`;
      if ($('openSource'))
        $('openSource').onclick = () => {
          pane = 'published';
          show();
        };
      $('holdAnswer').onclick = () => {
        Study.addMark(p, i, {
          source: k < 3 ? 'sample' : 'text',
          session: 0,
          pos: Mentor.chapters[k] || 0,
          chapter: k < 3 ? k : null,
          label: '课堂问答',
          text: answer,
        });
        pane = 'marks';
        show();
      };
      if (pane === 'guide') show();
    };
    function refresh(e) {
      if (e.key === Recap.key(i)) {
        if (pane !== 'marks') {
          pane = share() && share().at === info().at ? 'published' : 'guide';
          show();
        }
        feedback('课堂内容已更新。');
      }
      if (e.key === Journey.key(p, i)) {
        quiz();
        if (pane !== 'marks') show();
      }
    }
    show();
    quiz();
    window.addEventListener('storage', refresh);
    return () => {
      controller.abort();
      window.removeEventListener('storage', refresh);
    };
  }

  function editor(host, i, p, controller) {
    const c = courses[i],
      before = Recap.read(i),
      original = before.draft || Recap.sample(i);
    let revision = before.published?.issued;
    const material =
      Mentor.units[i].map((u) => u[2]).join('\n') +
      (original.at ? '\n' + (original.original ?? original.text) : '');
    host.innerHTML = `<section class="nbCard"><div class="nbLine"><h2>课堂素材</h2><small>${label()}</small></div>
 <p>${esc(original.sources)}</p>
 <label for="sourceText">讲课文字或字幕</label><textarea id="sourceText" maxlength="4200" rows="9">${esc(material)}</textarea>
 <div class="nbLine"><label class="filePick">导入 TXT / SRT / VTT<input type="file" accept=".txt,.srt,.vtt" id="uploadNotes"></label><button class="btn" id="compile">${icon}整理课堂笔记</button></div>
 <p class="nbInfo">仅使用有权处理的脱敏讲义，最多 4,200 字。${window.localNotebook ? '1,800 字内可用本机千问，超出时按原文提取。' : '当前按原文提取要点，不调用云端模型。'}</p>
 <div id="nbEvidence"><small>整理后可逐条核对文字出处。</small></div></section>
 <section class="nbCard"><div class="nbLine"><h2>学员版草稿</h2><small>教师审阅</small></div>
 <p>只发放编辑区中的文字。个人标记、作业与素材原文不会自动附上。</p>
 <textarea id="classDraft" maxlength="6000" rows="14" aria-label="学员版课堂笔记">${esc(original.text)}</textarea>
 <div class="tools"><button class="btn" id="issue">发放到本课学员端</button><a href="#notes/${i}">查看学员端 →</a></div>
 <p role="status" id="nbState">发放仅限同一浏览器内有课程权限的演示学员。</p>
 ${tools(i, false)}
 <div class="nbLinks"><a href="#care/${i}">查看学情跟进 ↗</a><a href="#clips/${i}/xhs">用示范讲义生成图文 ↗</a></div></section>`;
    const draft = $('classDraft'),
      source = $('sourceText'),
      send = $('issue'),
      generate = $('compile'),
      evidence = $('nbEvidence'),
      status = $('nbState');
    const say = (msg) => (status.textContent = msg);
    bindTools(p, i, () => '# ' + c.topic + '\n\n' + draft.value, say);
    draft.oninput = () => {
      send.disabled = false;
      say('草稿已修改，尚未发放。');
    };
    source.oninput = () => {
      send.disabled = true;
      evidence.textContent = '素材已修改，重新整理可更新出处。';
      say('当前草稿为上一个版本，请重新整理或手动修订后再发放。');
    };
    $('uploadNotes').onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > 180000 || !/\.(txt|srt|vtt)$/i.test(f.name))
        return say('请选择小于 180 KB 的文字或字幕文件。');
      try {
        const t = Study.lines((await f.text()).replace(/<[^>]*>/g, '')).join('\n');
        if (!t || t.length > 4200) return say('内容为空或超过 4,200 字，请选取课堂片段。');
        source.value = t;
        source.oninput();
      } catch {
        say('文件读取失败，请粘贴文字。');
      }
    };
    let previous = '';
    generate.onclick = async () => {
      const records = Study.lines(source.value);
      if (!records.length || records.length > 60 || records.join('').length > 4200)
        return say('请提供 1 至 60 句讲课内容，最多 4,200 字。');
      const prior = send.disabled;
      const lock = (flag) => {
        generate.disabled = source.disabled = draft.disabled = $('uploadNotes').disabled = flag;
        send.disabled = flag || prior;
      };
      lock(true);
      let findings = [],
        method = '原文提取';
      if (window.localNotebook && records.join('').length <= 1800) {
        try {
          findings = await modelRequest(status, records, '', controller, '本机千问正在梳理重点…');
          if (findings.length)
            method = findings.some((x) => x.verbatim)
              ? '本机千问 · 数字未通过核对的段落已改用原文'
              : '本机千问';
        } catch {
          method = '本次使用原文提取';
        }
      }
      if (controller.signal.aborted) return;
      lock(false);
      if (findings.length && findings.every((x) => x.verbatim)) method = '已按来源回填原文';
      if (!findings.length) {
        if (method === '本机千问') method = '模型没有提炼出要点，已改用原文提取';
        findings = Study.extract(records);
      }
      if (!findings.length) return say('没有足够内容，请补充课堂材料。');
      previous = draft.value;
      const build = findings.map((it, j) => {
        const originalLine = records[it.source - 1];
        const fact =
          /\d/.test(originalLine) && !it.body.includes(originalLine)
            ? '\n原文　' + originalLine
            : '';
        return `${j + 1}. ${it.title.replace(/^要点 \d+$/, '课堂要点')}\n${it.body}${fact}`;
      });
      draft.value = build.join('\n\n') + '\n\n复习任务\n请用自己的话复述一个要点，再给出一个例子。';
      send.disabled = false;
      evidence.innerHTML = `<h3>逐条核对　·　${findings.length} 条</h3>${findings.map((it, j) => `<details open><summary>要点 ${j + 1} · 原文第 ${it.source} 句</summary><p>${esc(records[it.source - 1])}</p></details>`).join('')}<button id="undoDraft">恢复整理前草稿</button>`;
      $('undoDraft').onclick = () => {
        draft.value = previous;
        evidence.textContent = '已恢复整理前草稿。';
        say('请核对后发放。');
      };
      say(method + ' · 请对照出处核对结论与数字，再发放。');
    };
    send.onclick = () => {
      const latest = Recap.read(i),
        text = draft.value.trim();
      if (!text) return say('请填写课堂笔记。');
      if ((latest.draft?.at || 0) !== original.at || latest.published?.issued !== revision)
        return say('课堂内容已更新，请先下载草稿，再重新打开。');
      const next = { ...original, original: original.original ?? original.text, text };
      revision = Date.now();
      const persisted = Recap.write(i, { draft: next, published: { ...next, issued: revision } });
      send.disabled = true;
      say(
        persisted
          ? '已发放。学员端打开「课堂笔记」即可查看老师讲义。'
          : '存储受限，当前窗口可查看。',
      );
    };
    return () => controller.abort();
  }
  return { mount, practice: (i) => quick[i] };
})();
