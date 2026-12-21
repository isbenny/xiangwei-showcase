const Journey = (() => {
  // One key per learner and lesson keeps the two live tabs independent of roster edits.
  const memory = new Map();
  const key = (p, i) => 'xw-progress-v1-' + p + '-' + (i === 0 ? 'garden' : i);
  const read = (p, i) => {
    const k = key(p, i);
    let saved;
    if (memory.has(k)) return memory.get(k);
    try {
      saved = JSON.parse(localStorage.getItem(k));
    } catch {}
    return saved || memory.get(k) || { events: [], videos: {} };
  };
  function edit(p, i, fn) {
    const state = read(p, i);
    fn(state);
    memory.set(key(p, i), state);
    try {
      localStorage.setItem(key(p, i), JSON.stringify(state));
      memory.delete(key(p, i));
    } catch {
      note('本次学习记录仅保留在当前页面。');
    }
  }
  function log(p, i, kind, extra = {}) {
    edit(p, i, (s) => {
      s.events.unshift({ kind, at: Date.now(), ...extra });
      s.events = s.events.slice(0, 100);
    });
  }
  function attempt(p, i, kind, choice, labels, correct, reason) {
    const chapter = (kind === 'quiz' ? Mentor.shifts : Mentor.drillChapters)[i][choice];
    const plan = kind === 'drill' && Study.pendingPlan(read(p, i).events);
    log(p, i, kind, {
      ok: choice === correct,
      value: labels[choice],
      chapter,
      reason,
      ...(plan ? { task: plan.id } : {}),
    });
  }
  const time = (t) =>
    String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const stamp = (ms) =>
    new Date(ms).toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  const labels = {
    notes: '保存课堂笔记',
    plan: '收到复习任务',
    pin: '课堂标记',
    resolved: '解决疑问',
    quiz: '随堂测验',
    drill: '课后练习',
    question: '知识点提问',
    submit: '提交作业',
    returned: '老师退回',
    graded: '完成批改',
    attend: '课堂签到',
    watch: '播放结束',
    seek: '定位复习',
  };
  function describe(e) {
    if (['quiz', 'drill'].includes(e.kind))
      return '选择 ' + e.value + ' · ' + (e.ok ? '正确' : '当时答错');
    return e.value || '';
  }
  function panel(p, i, work) {
    const state = read(p, i),
      tests = state.events.filter((e) => e.kind === 'drill' || e.kind === 'quiz');
    const plan = Study.pendingPlan(state.events);
    const [title, why, j] = plan
      ? ['完成老师布置的复练', plan.value, plan.chapter]
      : Mentor.recommend(i, state.events, work);
    const lines = state.events
      .slice(0, 8)
      .map(
        (e) =>
          `<li><time>${stamp(e.at)}</time><div><b>${labels[e.kind]}</b>　${esc(describe(e))}</div></li>`,
      )
      .join('');
    return `<div class="tools"><a href="#notes/${i}">打开课堂笔记 →</a>${state.events.some((e) => e.record) ? '<button id="myNote">下载已存笔记</button>' : ''}</div><div class="journeyLayout"><section class="nextStep"><small>下一步　 /　 ${courses[i].title}</small><h2>${esc(title)}</h2><p>${esc(why)}</p><div class="tools"><a class="btn" href="#learn/${i}/${j}">回看 ${time(Mentor.chapters[j])}　↗</a><a href="${plan ? '#notes/' + i : '#learn/' + i + '/practice'}">${plan ? '开始复练' : '再练一道'} →</a></div></section>
 <section class="history"><div class="line"><h2>学习足迹</h2><small>最近 ${Math.min(state.events.length, 8)} 条 · 北京时间</small></div><ol>${lines || '<li>完成一次练习后，这里会记录你的选择和订正。</li>'}</ol></section></div>
 <section class="surface"><div class="line"><h2>本课记录</h2><button id="journeyCSV">导出学习记录</button></div><div class="journeyStats"><div>微课观看覆盖<strong>${Mentor.pct(state.videos.sample)}%</strong></div><div>答题记录<strong>${tests.length} 次</strong></div><div>最近一次作答<strong>${!tests.length ? '未作答' : tests[0].ok ? '正确' : '待订正'}</strong></div><div>作业进度<strong>${work?.status || '未提交'}</strong></div></div><small>观看覆盖按实际播放区间去重，拖动跳过的部分不计入，播放结束且覆盖至少 95% 才记为看完。每门课保留最近 100 条事件。</small></section>`;
  }
  function bindReport(p, i) {
    if ($('myNote'))
      $('myNote').onclick = () =>
        download(
          'my-lesson-' + (i + 1) + '.md',
          read(p, i).events.find((e) => e.record)?.record || '',
        );
    $('journeyCSV').onclick = () =>
      download(
        'learning-' + i + '.csv',
        XW.csv([
          ['课程', '时间（北京时间）', '活动', '详情'],
          ...read(p, i).events.map((e) => [
            courses[i].title,
            stamp(e.at),
            labels[e.kind],
            describe(e),
          ]),
        ]),
      );
  }
  function mount(p, i, work, makeupSent) {
    const v = $('playback'),
      picker = $('clip'),
      root = $('coach'),
      units = Mentor.units[i];
    const deep = location.hash.split('/')[2];
    let source = 'sample',
      scheduled = false,
      storedDuration = 0;
    let closed = false;
    const tracked = () => read(p, i).videos[source] || {};
    const update = () => {
      const r = tracked();
      $('covered').textContent = '已看 ' + Mentor.pct(r) + '%';
      $('resume').hidden = !(r.last > 1 && r.last < r.duration - 0.8);
      $('resume').textContent = '继续 ' + time(r.last || 0);
    };
    function persist() {
      const duration = Number.isFinite(v.duration) ? v.duration : storedDuration;
      if (!v.played.length || !duration || duration <= 0) return;
      const list = Array.from({ length: v.played.length }, (_, j) => [
        v.played.start(j),
        v.played.end(j),
      ]);
      if (
        makeupSent &&
        source === 'sample' &&
        SchoolFlow.credit(i, p, makeupSent, list, duration)
      ) {
        if ($('makeupTip')) $('makeupTip').textContent = '已完成补课 · 平台已记录本次观看。';
      }
      edit(p, i, (s) => {
        const old = s.videos[source];
        s.videos[source] = {
          last: v.currentTime,
          duration,
          ranges: Mentor.mergeRanges([...(old?.ranges || []), ...list]),
        };
      });
      update();
    }
    root.innerHTML = `<div class="line"><h3>AI 随课答疑</h3><small>本地检索 · 示范微课</small></div>
 <form id="askLesson"><input aria-label="本课问题" required maxlength="100" placeholder="输入你没听懂的问题"><button class="btn">提问</button></form>
 <div class="exampleQs">${units
   .slice(1)
   .reverse()
   .map(([_, q]) => `<button>${q}</button>`)
   .join('')}</div><div id="grounded" role="status"></div>`;
    function seek(k, play = true) {
      if (source !== 'sample') {
        picker.selectedIndex = 0;
        picker.dispatchEvent(new Event('change'));
      }
      const start = Mentor.chapters[k];
      v.currentTime = start;
      log(p, i, 'seek', { value: units[k][0] + ' · ' + time(start) });
      if (play) v.play().catch(() => note('已定位，请点击播放。'));
      v.scrollIntoView({ block: 'center' });
    }
    Study.capture($('recordDoubt'), p, i, () => ({
      source: source === 'sample' ? 'sample' : 'replay',
      session: source === 'sample' ? 0 : Number(source.slice(6)),
      pos: v.currentTime,
      chapter:
        source === 'sample' ? Mentor.chapters.findLastIndex((sec) => sec <= v.currentTime) : null,
      label: '回放疑问',
    }));
    $('resume').onclick = () => {
      v.currentTime = tracked().last || 0;
      v.play().catch(() => note('请点击播放器继续。'));
    };
    $('askLesson').onsubmit = (e) => {
      e.preventDefault();
      const text = $('askLesson').querySelector('input').value.trim();
      const j = Mentor.predict[i](text);
      if (j === -1) {
        $('grounded').textContent = '这节课里没有找到可靠答案。换个说法，或把问题留给老师。';
        return;
      }
      log(p, i, 'question', { value: units[j][0], chapter: j });
      $('grounded').innerHTML =
        `<b>${units[j][0]}</b><p>${units[j][2]}</p><button class="lite" id="sourceJump">查看讲解　${time(Mentor.chapters[j])} ↗</button>`;
      $('sourceJump').onclick = () => seek(j);
    };
    root.querySelectorAll('.exampleQs button').forEach(
      (b) =>
        (b.onclick = () => {
          $('askLesson').querySelector('input').value = b.textContent;
          $('askLesson').requestSubmit();
        }),
    );
    function advice() {
      const events = read(p, i).events,
        plan = Study.pendingPlan(events);
      const [title, why, j] = plan
        ? ['老师布置了复练', plan.value, plan.chapter]
        : Mentor.recommend(i, events, work);
      $('follow').innerHTML =
        `<small>根据本课记录推荐</small><h3>${esc(title)}</h3><p>${esc(why)}</p><div class="tools"><button id="seekPoint">回看 ${time(Mentor.chapters[j])}</button><button id="openPractice">换题练习</button><a href="#growth/${i}">学习记录 →</a></div>`;
      $('seekPoint').onclick = () => seek(j);
      $('openPractice').onclick = practice;
    }
    function practice() {
      $('drill').open = true;
      $('drill').scrollIntoView({ block: 'center' });
    }
    advice();
    update();
    v.addEventListener('pause', persist);
    v.addEventListener('timeupdate', () => {
      if (!closed && root.isConnected && !scheduled) {
        scheduled = setTimeout(() => {
          scheduled = false;
          persist();
        }, 700);
      }
    });
    window.addEventListener('pagehide', persist);
    if (['practice', 'selftest'].includes(deep))
      requestAnimationFrame(() => {
        if (root.isConnected) practice();
      });
    if (/^[0-2]$/.test(deep)) {
      if (v.readyState >= 1) seek(+deep, false);
      else
        v.addEventListener(
          'loadedmetadata',
          () => {
            if (!closed) seek(+deep, false);
          },
          { once: true },
        );
    }
    return {
      advice,
      coverage: () => Mentor.pct(tracked()),
      source(id, seconds) {
        source = id;
        storedDuration = seconds;
        update();
      },
      persist,
      stop() {
        closed = true;
        clearTimeout(scheduled);
        persist();
        window.removeEventListener('pagehide', persist);
        v.removeEventListener('pause', persist);
        v.pause();
      },
    };
  }
  return { key, read, edit, log, attempt, mount, panel, bindReport, time };
})();
