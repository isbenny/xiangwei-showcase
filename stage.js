// Sample playback and classroom interactions run in this browser. No synthetic network scores.
const Stage = (() => {
  const scenes = [
    {
      id: 'group',
      name: '互动小班',
      course: 0,
      task: '随堂答题',
      intro: '跟着课件做一道题，提交后对照讲评。',
      tool: '随堂练习',
      tip: '先让学生独立作答，公布结果后用白板圈出关键条件。',
    },
    {
      id: 'pair',
      name: '一对一辅导',
      course: 2,
      task: '分步讲解',
      intro: '选一个不懂的知识点，回看对应片段。',
      tool: '个别辅导',
      tip: '请学生先说出卡住的步骤，再用批注逐步解释。',
    },
    {
      id: 'open',
      name: '大班公开课',
      course: 0,
      task: '讲师答疑',
      intro: '从听众提问中选择一个，查看讲义依据。',
      tool: '公开答疑',
      tip: '用引导讨论收集问题，集中讲评。此处只演示一个听众席位。',
    },
    {
      id: 'replay',
      name: '录播伴学',
      course: 0,
      task: '标记与复习',
      intro: '边看边标记，点击标记就能返回原处。',
      tool: '录播复习',
      tip: '按章节回放示范片段，支持倍速学习与标记。',
    },
    {
      id: 'work',
      name: '企业培训',
      course: 1,
      task: '岗位实操',
      intro: '模拟接手一张售后工单，做出处理决定。',
      tool: '岗位考核',
      tip: '展示工单条件后再发题。让学员说明处理顺序，核对缺失材料。',
    },
  ];
  const scene = (id) => scenes.find((s) => s.id === id) || scenes[0];
  const clock = (s) => '00:' + String(Math.max(0, Math.floor(s))).padStart(2, '0');
  function mount(slots) {
    const [, , key, source] = location.hash.split('/');
    const s = scene(key),
      i = s.id === 'replay' && /^[012]$/.test(source) ? Number(source) : s.course;
    const c = courses[i],
      units = Mentor.units[i];
    const label = s.name + ' · ' + c.title;
    const exercise = s.id === 'group' || s.id === 'work';
    const replay = s.id === 'replay';
    const ref = replay && Matrix.source(location.search, i);
    const invite = s.id === 'open';
    const sectionNames = units
      .map(
        ([title, q], j) =>
          `<button data-part="${j}"><span>${invite ? q : title}</span><small>${clock([0, 10, 15][j])} ↗</small></button>`,
      )
      .join('');
    app.innerHTML =
      Campus.shell('experience') +
      `<div class="campWrap cast">
     <div class="hubHead"><div><h1>直播教学体验</h1><p>切换班型体验课堂互动，使用示范微课实测本机播放表现。</p></div>
      <div class="tools"><a class="campLink" href="#experience/check">课前检测</a><a class="castLink" href="#experience/join">进入课堂</a><a class="campAction" href="#experience/create/${i}/${replay ? 'group' : s.id}">＋ 创建课堂</a></div>
     </div>
     <nav class="castTabs" aria-label="直播教学场景">${scenes.map((m) => `<a href="#experience/scene/${m.id}" ${s === m ? 'aria-current="page"' : ''}>${m.name}</a>`).join('')}</nav>
     <div class="castRoom">
       <section class="castPlayer"><div class="castBar"><strong>${c.topic}</strong><span>无声样片　/　21 秒</span></div>
         <div class="castFilm"><video playsinline preload="auto" muted id="classSample" aria-label="${label}"></video><button id="castPlay">${Campus.icon('M8 5l11 7-11 7z')} <span>播放样片</span></button></div>
         <div class="castTools">
          <button id="miniPlay">播放</button><span id="playTime">00:00</span><input id="castSeek" aria-label="播放进度" type="range" min="0" max="21" value="0" step="0.1">
          <select aria-label="倍速" id="castSpeed">${[1, 1.25, 1.5, 2].map((n) => `<option value="${n}">${n}×</option>`).join('')}</select><button id="castFull">全屏</button>
         </div>
       </section>
       <aside class="castSide"><div class="castBar"><strong>${s.task}</strong><span>${s.name}</span></div>
       <p>${s.intro}</p>
       ${
         ref
           ? `<div class="castTrial"><b>${ref.label} · 渠道试听</b>
       <button id="castInterest" class="btn" disabled>想了解课程</button><small id="castIntentState" role="status">播放后可模拟登记，仅本机可见。</small></div>`
           : ''
       }
       <div class="castTask">${exercise ? `<h3>${c.question}</h3>${c.options.map((o, j) => `<button data-pick="${j}"><b>${'ABC'[j]}</b> ${o}</button>`).join('')}<button id="castSend" class="btn" disabled>提交答案</button>` : replay ? `<div class="castMarks"><button class="btn" id="newMark">＋ 标记当前时间</button><div id="bookmarks"></div></div><h3>章节</h3>${sectionNames}` : sectionNames}</div>
       <div id="castFeedback" role="status"></div>
       </aside>
     </div>
     <section class="castMeter"><div class="meterTitle"><h2>流畅度实测</h2><small id="castInfo" role="status">播放后显示数据</small></div>
     ${[
       ['firstFrame', '首帧时间'],
       ['lostFrames', '掉帧 / 总帧'],
       ['buffering', '中途缓冲'],
       ['recovered', '恢复用时'],
     ]
       .map(([id, n]) => `<div><small>${n}</small><strong id="${id}">—</strong></div>`)
       .join('')}
     <button id="cutStream" disabled>模拟中断</button></section>
     <p class="hubFine">首帧按首次播放到画面呈现计时，可能命中缓存。中断会重新加载样片并恢复进度，不含手动暂停时间。以上数据仅限本机，跨网延迟和并发待实测。</p>
     <div class="castMore"><a href="#experience/cloud"><b>云端互动课堂 ↗</b><small>第三方独立体验 · 双端入课与连麦</small></a>
     <a href="#live/${i}"><b>讲师工作台 →</b><small>白板批注、双窗口互动、课件录制</small></a>
     <a href="#experience/invite"><b>已有云端邀请 →</b><small>使用课堂链接进入云教室</small></a></div>
     ${slots.length ? `<section class="xpRecent"><h2>本机课堂</h2>${slots.map((v) => `<a href="#experience/ready/${v.room.id}"><strong>${esc(v.room.title)}</strong><span>${Experience.split(v.room.id)}</span><span>${SchoolFlow.state(v)}　→</span></a>`).join('')}</section>` : ''}
     <div class="campEnd"><span>湖南向唯科技有限公司</span><a href="#geo/${i}">用这节课制作多平台招生素材 →</a></div></div>`;
    const v = $('classSample'),
      play = $('castPlay'),
      mini = $('miniPlay'),
      cut = $('cutStream'),
      info = $('castInfo'),
      seek = $('castSeek'),
      feedback = $('castFeedback'),
      rate = $('castSpeed');
    if (ref) {
      $('castInterest').onclick = () => {
        const state = Matrix.signal(ref, 'intent');
        $('castInterest').disabled = state === '已留意向';
        $('castIntentState').textContent =
          state === '已留意向' ? '已在本机记录意向，未发送给机构。' : state;
      };
    }
    let first = null,
      started = false,
      interrupted = false,
      pos = 0,
      pending = false,
      waits = 0,
      frame,
      live = true,
      waiting = false;
    const sourceUrl = window.offlineClips?.[i] || 'lesson' + i + '.mp4?v=140';
    const markList = [];
    function refresh() {
      seek.value = String(v.currentTime);
      $('playTime').textContent = clock(v.currentTime);
      if (started && !interrupted)
        $('lostFrames').textContent = Experience.quality(v.getVideoPlaybackQuality?.());
      cut.disabled = !started || v.ended || v.currentTime < 0.2 || v.currentTime > 20.3 || pending;
    }
    function show(message) {
      info.textContent = message;
      const text = interrupted
        ? '恢复播放'
        : v.ended
          ? '重播'
          : v.currentTime > 0
            ? '继续播放'
            : '播放样片';
      play.hidden = !v.paused && !interrupted;
      play.querySelector('span').textContent = text;
      mini.textContent = interrupted ? '恢复' : v.paused ? '播放' : '暂停';
    }
    function run() {
      if (!live || pending) return;
      if (interrupted) {
        restore();
        return;
      }
      if (!v.paused) {
        v.pause();
        return;
      }
      if (v.ended) v.currentTime = 0;
      if (first === null) first = performance.now();
      v.playbackRate = +rate.value;
      if (!started && v.requestVideoFrameCallback) {
        if (frame != null) v.cancelVideoFrameCallback(frame);
        frame = v.requestVideoFrameCallback(() => {
          if (!live || interrupted) return;
          $('firstFrame').textContent = Math.round(performance.now() - first) + ' ms';
        });
      }
      v.play().catch(() => {
        if (live && !interrupted && v.paused) {
          if (!started) first = null;
          show('播放未启动，请重试');
        }
      });
    }
    function go(t) {
      if (pending || interrupted) {
        note('请先恢复播放。');
        return;
      }
      v.currentTime = t;
      if (v.paused) run();
    }
    let guard, reloadController, replayURL;
    async function restore() {
      if (!interrupted || pending) return;
      const t = performance.now();
      pending = true;
      cut.disabled = play.disabled = mini.disabled = true;
      info.textContent = '正在恢复…';
      const fail = () => {
        if (!live || !pending) return;
        pending = false;
        reloadController?.abort();
        if (frame != null) v.cancelVideoFrameCallback?.(frame);
        clearTimeout(guard);
        v.onloadedmetadata = v.onseeked = null;
        v.pause();
        show('恢复失败，可重试');
        cut.disabled = play.disabled = mini.disabled = false;
      };
      v.onloadedmetadata = () => {
        v.onloadedmetadata = null;
        v.onseeked = () => {
          v.onseeked = null;
          if (Math.abs(v.currentTime - pos) > 0.35) return fail();
          v.playbackRate = +rate.value;
          const complete = () => {
            if (!live || !pending) return;
            clearTimeout(guard);
            interrupted = pending = false;
            $('recovered').textContent = Math.round(performance.now() - t) + ' ms';
            play.disabled = mini.disabled = seek.disabled = false;
            cut.textContent = '模拟中断';
            refresh();
            show('已恢复到 ' + clock(pos));
          };
          if (v.requestVideoFrameCallback) frame = v.requestVideoFrameCallback(complete);
          v.play()
            .then(() => {
              if (!v.requestVideoFrameCallback) complete();
            })
            .catch(fail);
        };
        v.currentTime = pos;
      };
      guard = setTimeout(fail, 10000);
      try {
        // Some static servers ignore Range. Seek on a complete copy after an interruption.
        if (window.offlineClips?.[i]) v.src = sourceUrl;
        else {
          const { signal } = (reloadController = new AbortController());
          const response = await fetch(sourceUrl, { signal });
          if (!response.ok) return fail();
          const blob = await response.blob();
          if (!live || signal.aborted || !pending) return;
          if (replayURL) URL.revokeObjectURL(replayURL);
          v.src = replayURL = URL.createObjectURL(blob);
        }
        v.load();
      } catch (error) {
        if (error.name !== 'AbortError') fail();
      }
    }
    cut.onclick = () => {
      if (interrupted) return restore();
      pos = v.currentTime;
      interrupted = true;
      v.pause();
      v.removeAttribute('src');
      v.load();
      cut.textContent = '恢复播放';
      seek.disabled = true;
      $('recovered').textContent = '—';
      show('已中断 · 保留 ' + clock(pos));
    };
    v.onplaying = () => {
      if (!live || interrupted) return;
      waiting = false;
      if (!started && ref) {
        const state = Matrix.signal(ref, 'play');
        $('castInterest').disabled = state === '已留意向';
        $('castIntentState').textContent = state + ' · 仅本机演示，无需填写联系方式。';
      }
      started = true;
      $('buffering').textContent = waits + ' 次';
      refresh();
      show('正在播放');
    };
    v.onwaiting = () => {
      if (started && !waiting && !interrupted && !v.seeking && !v.paused) {
        waiting = true;
        $('buffering').textContent = ++waits + ' 次';
        info.textContent = '正在缓冲';
      }
    };
    v.ontimeupdate = () => {
      if (!interrupted) refresh();
    };
    v.onpause = () => {
      if (!interrupted) show(v.ended ? '样片播放完毕' : '已暂停');
    };
    v.onended = () => {
      refresh();
      show('样片播放完毕');
    };
    v.onerror = () => {
      if (!interrupted) show('样片加载失败，请刷新重试');
    };
    v.src = sourceUrl;
    mini.onclick = play.onclick = run;
    seek.oninput = () => {
      if (!interrupted) v.currentTime = +seek.value;
    };
    rate.onchange = () => (v.playbackRate = +rate.value);
    $('castFull').onclick = async () => {
      try {
        const panel = v.closest('.castPlayer');
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (panel.requestFullscreen) await panel.requestFullscreen();
        else v.webkitEnterFullscreen();
      } catch {
        note('本机浏览器暂不支持全屏。');
      }
    };
    const buttons = app.querySelectorAll('[data-part]');
    buttons.forEach(
      (b) =>
        (b.onclick = () => {
          const j = +b.dataset.part;
          buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          feedback.textContent = units[j][2];
          go([0, 10, 15.3][j]);
        }),
    );
    if (exercise) {
      const picks = app.querySelectorAll('[data-pick]'),
        submit = $('castSend');
      let picked = -1;
      picks.forEach(
        (b) =>
          (b.onclick = () => {
            picked = +b.dataset.pick;
            picks.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
            submit.disabled = false;
            feedback.textContent = '';
          }),
      );
      submit.onclick = () => {
        feedback.textContent = (picked === c.answer ? '回答正确。' : '再想一想。') + c.explain;
        if (s.id === 'work')
          feedback.textContent +=
            picked === c.answer ? '工单转入「待补资料」。' : '工单保留在「待核实」。';
        submit.disabled = true;
      };
    }
    if (replay)
      $('newMark').onclick = () => {
        const t = Math.floor(interrupted ? pos : v.currentTime);
        if (markList.includes(t)) {
          feedback.textContent = '这里已经有标记了。';
          return;
        }
        markList.push(t);
        feedback.textContent = '本次预览已记录，切换场景后清空。';
        const jump = document.createElement('button');
        jump.textContent = '回到 ' + clock(t);
        jump.onclick = () => go(t);
        $('bookmarks').append(jump);
      };
    return () => {
      live = false;
      reloadController?.abort();
      if (replayURL) URL.revokeObjectURL(replayURL);
      clearTimeout(guard);
      if (frame != null) v.cancelVideoFrameCallback?.(frame);
      v.ontimeupdate =
        v.onpause =
        v.onended =
        v.onwaiting =
        v.onplaying =
        v.onerror =
        v.onloadedmetadata =
        v.onseeked =
          null;
      v.pause();
      v.removeAttribute('src');
      v.load();
    };
  }
  return { mount, scenes, scene };
})();
if (typeof module !== 'undefined') module.exports = Stage;
