// Tencent hosts its own session. No provider ID or token belongs in our state or URLs.
const Experience = (() => {
  const center = 'https://www.tencentclass.net/1.8.0-exp-center/login.html?expCenter=true';
  const noOp = () => {};
  const split = (id) => id.replace(/(\d{3})(?=\d)/g, '$1 ');
  const parseCode = (s = '') =>
    /^[1-9]\d{8}$/.test(s.replace(/\s/g, '')) ? s.replace(/\s/g, '') : '';
  function providerLink(s) {
    try {
      const url = new URL(s.trim());
      if (
        url.origin !== 'https://www.tencentclass.net' ||
        url.username ||
        url.password ||
        !/^\/(?:latest|[0-9]+\.[0-9]+\.[0-9]+)\/(?:class|login)\.html$/.test(url.pathname)
      )
        return '';
      // Do not accept arbitrary post-class redirects.
      const back = url.searchParams.getAll('back_url');
      if (
        back.length > 1 ||
        (back.length && back[0] !== 'https://www.tencentclass.net/latest/login.html')
      )
        return '';
      return url.href;
    } catch {
      return '';
    }
  }
  function lookup(s, read = SchoolFlow.read) {
    const id = parseCode(s);
    if (!id) return;
    for (const i of [0, 1, 2]) {
      const slot = read(i);
      if (slot.room?.id === id) return { i, slot };
    }
  }
  const time = (v) =>
    SchoolFlow.beijing(v.at).replace('T', ' ') +
    ' – ' +
    (SchoolFlow.day(v.at) !== SchoolFlow.day(v.at + v.minutes * 60000) ? '次日 ' : '') +
    SchoolFlow.beijing(v.at + v.minutes * 60000).slice(-5) +
    '（北京）';
  const external = 'target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"';
  const single = () => location.protocol === 'file:' || !('BroadcastChannel' in window);
  const link = (id) => location.href.split('#')[0] + '#experience/join/' + id;
  const invite = (v) =>
    [
      v.room.title,
      time(v),
      '向唯课堂号 ' + split(v.room.id),
      '同一浏览器打开，教师开课后入场',
      link(v.room.id),
    ].join('\n');
  async function copy(t) {
    try {
      await navigator.clipboard.writeText(t);
      note('已复制');
    } catch {
      dialog('选中后复制', `<textarea rows="6" readonly id="manualCopy">${esc(t)}</textarea>`);
      $('manualCopy').select();
    }
  }
  const homeBack = '<a class="campLink" href="#experience">← 体验课堂</a>';
  function stage(title, html, style = '') {
    app.innerHTML =
      Campus.shell('experience') +
      `<div class="xpPage ${style}">${homeBack}<section class="xpPanel"><h1>${title}</h1>${html}</section></div>`;
  }
  function lobby() {
    const icon = Campus.icon;
    const slots = [0, 1, 2]
      .map((i) => SchoolFlow.read(i))
      .filter((v) => v.room && (v.phase === 'ready' || SchoolFlow.online(v)));
    app.innerHTML =
      Campus.shell('experience') +
      `<div class="campWrap xpLobby">
    <section class="xpHero"><div><div class="xpKicker"><i></i>向唯课堂　/　互动教学</div>
    <h1>上一节互动课</h1><p>创建课堂，在同一浏览器里体验签到、举手和答题。<br>下课后，回到平台查看出勤和课堂笔记。</p>
    <div class="tools"><a class="campAction" href="#experience/create">${icon('M12 5v14M5 12h14')} 创建课堂</a><a class="campAction" href="#experience/join">${icon('M14 4h6v16h-6M3 12h12m-5-5 5 5-5 5')} 进入课堂</a></div></div>
    <a class="xpArt" href="#tour" aria-label="体验花圃互动示范课"><svg viewBox="0 0 420 286" aria-hidden="true"><defs><pattern id="tiles" width="42" height="42" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="40" height="40" rx="3" fill="#67bbec" fill-opacity=".32" stroke="#97e5ff" stroke-opacity=".5"/></pattern></defs>
    <g transform="matrix(.92 -.37 .85 .48 19 143)"><path fill="#15387a" d="M0 0h252v168H0z" transform="translate(-25 27)"/><path fill="#355dac" d="M0 0h252v168H0z" transform="translate(-13 14)"/><rect width="252" height="168" fill="url(#tiles)"/><path class="xpTrace" d="M0 0H252V168H0Z" stroke="#ffe299" stroke-width="4" fill="none"/><g fill="#fff2cc"><circle r="6"/><circle cx="252" r="6"/><circle cy="168" r="6"/><circle cx="252" cy="168" r="6"/></g></g>
    <g fill="#d5e8ff" font-size="15"><text x="106" y="88" transform="rotate(-22 106 88)">6 m</text><text x="344" y="89" transform="rotate(30 344 89)">4 m</text></g><text x="206" y="145" text-anchor="middle" font-size="28" font-weight="600" fill="white">24 m²</text></svg><span>花圃里的周长与面积　↗</span></a></section>
    <div class="xpChoices">
    ${[
      [
        'check',
        'M3 5h18v13H3zM8 21h8M5 12h4l2-4 3 7 2-3h3',
        '课前检测',
        '实测样片播放、摄像头和麦克风',
      ],
      [
        'cloud',
        'M6 18a5 5 0 0 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8z',
        '云端互动课堂',
        '在向唯课堂体验云端建课与连麦',
      ],
      [
        'invite',
        'M10 14a5 5 0 0 1 0-7l3-3a5 5 0 0 1 7 7l-3 3M14 10a5 5 0 0 1 0 7l-3 3a5 5 0 0 1-7-7l3-3',
        '已有课堂链接',
        '粘贴云端课堂邀请，直接入课',
      ],
    ]
      .map(
        ([route, path, title, desc]) =>
          `<a href="#experience/${route}"><b>${icon(path)}${title}</b><p>${desc}</p><span>↗</span></a>`,
      )
      .join('')}</div>
    ${slots.length ? `<section class="xpRecent"><h2>本机课堂</h2>${slots.map((v) => `<a href="#experience/ready/${v.room.id}"><strong>${esc(v.room.title)}</strong><span>${split(v.room.id)}</span><span>${SchoolFlow.state(v)}　→</span></a>`).join('')}</section>` : ''}
    <div class="campEnd"><span>湖南向唯科技有限公司</span><a class="campLink" href="#geo">把示范课整理成 GEO 招生页 →</a></div></div>`;
  }
  function cloudRoom(url = center, inline = false) {
    if (!inline && matchMedia('(max-width: 800px)').matches) {
      stage(
        '云端互动课堂',
        `<p>云教室由第三方提供，入课时按需授权设备。小屏建议独立打开，或选择向唯课堂的手机演示。</p><div class="xpPhone"><a class="btn" id="goCloud" ${external}>独立打开云教室 ↗</a><a href="#experience/create" class="campLink">创建向唯课堂 →</a><button id="forceFrame">继续在站内体验</button></div>`,
      );
      $('goCloud').href = url;
      let stop = noOp;
      $('forceFrame').onclick = () => (stop = cloudRoom(url, true));
      return () => {
        stop();
        $('goCloud')?.removeAttribute('href');
      };
    }
    app.innerHTML = `<section class="xpCloud"><div class="xpBar"><a class="campBrand" href="#education"><img src="mark.svg" width="30" height="30" alt="">向唯课堂</a><h1>云端互动课堂</h1><span>第三方服务 · 入课时按需授权</span><a class="campLink xpExit" href="#experience">返回大厅</a><a id="cloudPop" class="btn" ${external}>独立打开 ↗</a></div>
    <div class="xpFrame"><p role="status" id="cloudLoad">向唯课堂正在连接云教室…</p><iframe title="云端互动课堂 · 第三方服务" referrerpolicy="no-referrer" allow="camera https://www.tencentclass.net; microphone https://www.tencentclass.net; display-capture https://www.tencentclass.net; autoplay https://www.tencentclass.net; fullscreen https://www.tencentclass.net"></iframe></div>
    <div class="xpHint"><strong>湖南向唯科技有限公司</strong><button hidden id="xpZoom">原尺寸</button><span>若页面空白或设备受限，请独立打开。</span><a href="https://www.tencentclass.net/" ${external}>服务商官网 ↗</a><a href="#experience/create">创建向唯课堂 →</a></div></section>`;
    const frame = app.querySelector('.xpFrame iframe');
    const notice = $('cloudLoad');
    $('cloudPop').href = url;
    frame.onload = () => (notice.hidden = true);
    // Keep the provider's desktop layout and scale the full frame without reading its DOM.
    const host = frame.parentElement,
      zoom = $('xpZoom');
    let natural = false;
    function fit() {
      const width = host.clientWidth,
        height = host.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(1, width / 780, height / 610);
      zoom.hidden = scale === 1;
      const ratio = natural ? 1 : scale;
      frame.style.width = Math.max(780, width / ratio) + 'px';
      frame.style.height = Math.max(610, height / ratio) + 'px';
      frame.style.transform = 'scale(' + ratio + ')';
      host.style.overflow = natural ? 'auto' : 'hidden';
      host.scrollTop = 0;
      host.scrollLeft = natural ? Math.max(0, (host.scrollWidth - width) / 2) : 0;
    }
    zoom.onclick = () => {
      natural = !natural;
      zoom.textContent = natural ? '适应屏幕' : '原尺寸';
      fit();
    };
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    observer?.observe(host);
    fit();
    frame.src = url;
    return () => {
      observer?.disconnect();
      frame.remove();
      $('cloudPop')?.removeAttribute('href');
    };
  }
  function personal() {
    stage(
      '向唯课堂 · 链接入课',
      `<form id="personal" autocomplete="off"><label>云端课堂邀请地址<input id="originLink" type="url" required maxlength="4096" autocomplete="off" placeholder="粘贴完整的云端课堂邀请链接"></label>
    <p>只使用你有权进入的课堂。点击后由第三方课堂服务加载，可能请求音视频权限。向唯不保存链接，也不把它写入分享地址。个人链接可能过期，请勿公开转发。</p><div id="badLink" role="alert"></div><button class="btn">打开云端课堂</button></form>`,
    );
    let stop = noOp;
    $('personal').onsubmit = (e) => {
      e.preventDefault();
      const url = providerLink($('originLink').value);
      if (!url) {
        $('badLink').textContent = '链接与当前云教室不匹配，请复制完整的课堂或邀请页面地址。';
        return;
      }
      $('originLink').value = '';
      stop = cloudRoom(url);
    };
    return () => stop();
  }
  function create(n) {
    const i = [0, 1, 2].includes(+n) ? +n : 0;
    const v = SchoolFlow.read(i);
    const now = () => SchoolFlow.beijing(Date.now() + 5 * 60000);
    const teacher = esc(v.teacher);
    stage(
      '创建课堂',
      `<form id="createRoom" class="xpForm">
    <label class="xpFull">示范课件<select id="xpCourse">${courses.map((c, k) => `<option value="${k}" ${k === i ? 'selected' : ''}>${c.title} · ${c.topic}（${k ? '会员' : '免费'}）</option>`).join('')}</select></label>
    <label class="xpFull">课堂名称<input id="xpTitle" required maxlength="40" value="${courses[i].topic}"></label>
    <label>教师昵称<input id="xpTeacher" required maxlength="18" value="${teacher}"></label><label>助教昵称（选填）<input id="xpAide" maxlength="18" placeholder="仅作排课备注"></label>
    <label>上课时间（北京）<input id="xpAt" type="datetime-local" required value="${v.revision && v.phase === 'ready' && v.at > Date.now() ? SchoolFlow.beijing(v.at) : now()}"></label>
    <label>计划时长<select id="xpMinutes">${[30, 45, 60, 90].map((m) => `<option value="${m}" ${m === v.minutes ? 'selected' : ''}>${m} 分钟</option>`).join('')}</select></label>
    <p class="xpFull">${SchoolFlow.online(v) ? '本课正在上课，请选择其他课件。' : v.phase === 'ready' && v.revision ? '创建后将更新本课排期，原课堂号失效。' : '同步到三端课表，可提前开课。'} 本机演示共用一个学生席位。</p><div class="xpFull" role="alert" id="xpError"></div>
    <div class="tools xpFull"><button class="btn" ${SchoolFlow.online(v) ? 'disabled' : ''}>创建课堂</button><a class="campLink" href="#experience/check" target="_blank" rel="noopener">先检测设备 ↗</a></div></form>`,
      'xpWide',
    );
    $('xpCourse').onchange = () => (location.hash = 'experience/create/' + $('xpCourse').value);
    $('createRoom').onsubmit = (e) => {
      e.preventDefault();
      const id = String(100000000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000000));
      const data = {
        room: { title: $('xpTitle').value.trim(), assistant: $('xpAide').value.trim(), id },
        at: Date.parse($('xpAt').value + ':00+08:00'),
        teacher: $('xpTeacher').value.trim(),
        minutes: +$('xpMinutes').value,
      };
      const error = SchoolFlow.plan(i, data, v.revision);
      if (error) {
        $('xpError').textContent = error;
        return;
      }
      location.hash = 'experience/ready/' + id;
    };
  }
  function ready(id) {
    const entry = lookup(id);
    if (!entry || (entry.slot.phase !== 'ready' && !SchoolFlow.online(entry.slot))) {
      stage(
        '课堂号已失效',
        '<p>课堂已结束、中断或课表已更新。请核对当前浏览器的课表。</p><a class="btn" href="#teacher">查看教师端</a>',
      );
      return;
    }
    const { i, slot: v } = entry,
      online = SchoolFlow.online(v);
    stage(
      online ? '正在上课' : '课堂已创建',
      `<div class="xpTicket"><h2>${esc(v.room.title)}</h2><p>${time(v)}</p><p>教师　${esc(v.teacher)}${v.room.assistant ? '　助教　' + esc(v.room.assistant) : ''}</p><div class="line"><strong>${split(id)}</strong><button id="copyCode">复制课堂号</button></div></div>
    <p>${single() ? '单窗口模式，开课后切换学员视角。' : '仅限同一浏览器。教师开课后，学生可用课堂号或邀请链接进入。'}</p>
    <div class="tools">${online ? '<a class="btn" href="#experience/join/' + id + '">进入学生端</a>' : '<a class="btn" href="#live/' + i + '/' + id + '">立即进入教室 →</a>'}
    ${single() ? '' : '<button id="copyInvite">复制邀请信息</button>'}<a class="campLink" href="#experience/check/${id}">课前检测</a></div>`,
    );
    $('copyCode').onclick = () => copy(id);
    if ($('copyInvite')) $('copyInvite').onclick = () => copy(invite(v));
  }
  function join(raw) {
    const initial = parseCode(raw || '');
    stage(
      '进入课堂',
      `<form id="xpEnter"><label>向唯课堂号<input id="joinCode" inputmode="numeric" maxlength="13" placeholder="输入 9 位课堂号" required value="${initial}"></label><p>请在创建课堂的同一浏览器内打开。云端课堂请使用<a class="campLink" href="#experience/cloud">云教室入口</a>。</p><div id="joinInfo" aria-live="polite"></div><button class="btn">进入课堂</button></form>`,
    );
    function tryJoin(submit = false) {
      const entry = lookup($('joinCode').value),
        v = entry?.slot;
      let msg;
      if (single()) msg = '当前环境请在教师端开课并切换学员视角。';
      else if (!v) msg = '找不到该课堂。请核对 9 位课堂号和浏览器。';
      else if (v.phase === 'ready') msg = v.room.title + ' · 等待老师开课，开课后可进入。';
      else if (!SchoolFlow.online(v)) msg = '课堂已结束或中断，请联系老师。';
      else if (submit) {
        location.hash = 'student/' + v.token;
        return;
      } else msg = v.room.title + ' · 已开课，点击进入。';
      $('joinInfo').textContent = msg;
    }
    $('xpEnter').onsubmit = (e) => {
      e.preventDefault();
      tryJoin(true);
    };
    $('joinCode').oninput = () => {
      if (parseCode($('joinCode').value)) tryJoin();
      else $('joinInfo').textContent = '';
    };
    if (initial) tryJoin();
    const refresh = () => {
      if (parseCode($('joinCode').value)) tryJoin();
    };
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }

  function quality(q) {
    if (
      !q ||
      !Number.isInteger(q.totalVideoFrames) ||
      q.totalVideoFrames <= 0 ||
      !Number.isInteger(q.droppedVideoFrames) ||
      q.droppedVideoFrames < 0 ||
      q.droppedVideoFrames > q.totalVideoFrames
    )
      return '—';
    return q.droppedVideoFrames + ' / ' + q.totalVideoFrames;
  }
  function check(id) {
    const prior = lookup(id)?.slot;
    const ticket = prior && (prior.phase === 'ready' || SchoolFlow.online(prior)) ? prior : null;
    stage(
      '课前检测',
      `<div class="xpCheck"><div><div class="xpPlayer"><video muted playsinline id="sampleVideo" aria-label="课堂样片"></video><span id="sampleStatus" role="status">播放 6 秒示范微课，检查本机表现</span></div>
    <div class="xpStats"><div>首帧时间<strong id="xpStart">—</strong></div><div>掉帧 / 总帧<strong id="xpFrames">—</strong></div><div>中途缓冲<strong id="xpStalls">—</strong></div></div>
    <div class="tools"><button class="btn" id="xpRun">开始播放检测</button><button id="xpExport" hidden>导出检测记录 ↓</button></div><p>首帧从点击算起，可能命中缓存。数据仅反映本次样片播放，未测量跨网直播延迟。浏览器不支持的指标显示为「—」。</p></div>
    <div class="xpDevices"><h2>本机设备</h2><div class="line">网络状态<span id="xpNet"></span></div>
    <div class="line">浏览器双窗口<span>${single() ? '请用单页切换' : '支持'}</span></div>
    <div class="line">摄像头<button id="xpCamera">预览画面</button></div><video hidden muted playsinline id="camView" aria-label="本机摄像头预览"></video>
    <div class="line">麦克风<button id="xpMic">检测音量</button></div><meter hidden id="xpLevel" min="0" max="1" aria-label="输入电平"></meter>
    <div class="line">扬声器<button id="xpBeep">播放提示音</button></div>
    <p id="xpPermission" role="status">按需授权，仅在本机预览，不录制。离开此页或切到后台即关闭设备。</p></div></div>
    <div class="xpBottom"><a class="campAction" href="${ticket ? '#experience/ready/' + ticket.room.id : '#experience/create'}">${ticket ? '返回课堂信息' : '创建课堂'} →</a><a class="campLink" href="#experience/cloud">体验云端课堂</a><a class="campLink" href="#pilot/live">查看直播试点方案</a></div>`,
      'xpTest',
    );
    const player = $('sampleVideo'),
      run = $('xpRun'),
      status = $('sampleStatus'),
      cam = $('camView'),
      meter = $('xpLevel'),
      hint = $('xpPermission');
    const net = () => ($('xpNet').textContent = navigator.onLine ? '浏览器在线' : '浏览器离线');
    net();
    let current = 0,
      guard,
      callback,
      runActive = false;
    function done(message) {
      current++;
      runActive = false;
      clearTimeout(guard);
      if (callback != null) player.cancelVideoFrameCallback?.(callback);
      player.onwaiting = player.onerror = player.ontimeupdate = player.onended = null;
      player.pause();
      run.disabled = false;
      run.textContent = '重新检测';
      status.textContent = message;
    }
    run.onclick = async () => {
      const seq = ++current;
      run.disabled = true;
      runActive = true;
      $('xpExport').hidden = true;
      const start = performance.now();
      let first = false,
        waits = 0;
      for (const key of ['xpStart', 'xpFrames', 'xpStalls']) $(key).textContent = '—';
      status.textContent = '正在加载样片…';
      player.src = window.offlineClips?.[0] || 'lesson0.mp4?v=140';
      if (player.requestVideoFrameCallback)
        callback = player.requestVideoFrameCallback(() => {
          if (seq === current)
            $('xpStart').textContent = Math.round(performance.now() - start) + ' ms';
        });
      player.onwaiting = () => {
        if (first) $('xpStalls').textContent = ++waits + ' 次';
      };
      player.ontimeupdate = () => {
        if (player.currentTime <= 0 || seq !== current) return;
        if (!first) {
          first = true;
          $('xpStalls').textContent = '0 次';
        }
        $('xpFrames').textContent = quality(player.getVideoPlaybackQuality?.());
        status.textContent = '检测中 · ' + player.currentTime.toFixed(1) + ' s';
        if (player.currentTime >= 6) {
          done('检测完成 · 本机样片');
          const report = [
            ['向唯课堂', '本机样片检测'],
            ['时间（北京）', SchoolFlow.beijing(Date.now()).replace('T', ' ')],
            ['片源', window.offlineClips ? '内嵌课件' : '网页课件（可能有缓存）'],
            ['播放时长（秒）', player.currentTime.toFixed(2)],
            ['视频尺寸', player.videoWidth + ' × ' + player.videoHeight],
            ['首帧时间', $('xpStart').textContent],
            ['掉帧 / 总帧', $('xpFrames').textContent],
            ['中途缓冲', $('xpStalls').textContent],
            ['范围', '仅限本次样片播放，未测跨网直播、并发或设备质量。'],
          ];
          $('xpExport').hidden = false;
          $('xpExport').onclick = () => download('playback-check.csv', XW.csv(report));
        }
      };
      player.onended = () => done('样片已结束');
      guard = setTimeout(() => done('样片加载超时，请检查网络后重试'), 25000);
      player.onerror = () => done('无法播放样片，请检查网络或更换浏览器');
      try {
        await player.play();
      } catch {
        if (seq === current) done('播放未启动，请重试');
      }
    };
    const devices = {};
    const audio = () => new (window.AudioContext || window.webkitAudioContext)();
    function stop(key) {
      const item = devices[key];
      if (!item) return;
      delete devices[key];
      item.stream?.getTracks().forEach((t) => t.stop());
      item.audio?.close().catch(noOp);
      cancelAnimationFrame(item.raf);
      if (key === 'video') {
        cam.srcObject = null;
        cam.hidden = true;
      } else meter.hidden = true;
      item.btn.textContent = item.text;
      item.btn.disabled = false;
    }
    async function toggle(key, btn) {
      if (devices[key]) {
        stop(key);
        hint.textContent = '已停止该设备。';
        return;
      }
      const item = (devices[key] = { btn, text: btn.textContent });
      btn.disabled = true;
      hint.textContent = '请在浏览器中确认所选设备权限。';
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ [key]: true });
        if (item !== devices[key]) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        item.stream = stream;
        stream.getTracks()[0].onended = () => {
          if (item === devices[key]) stop(key);
        };
        if (key === 'video') {
          cam.srcObject = stream;
          cam.hidden = false;
          await cam.play();
        } else {
          const a = (item.audio = audio()),
            meterNode = a.createAnalyser();
          a.createMediaStreamSource(stream).connect(meterNode);
          await a.resume();
          const bytes = new Uint8Array(meterNode.fftSize);
          const draw = () => {
            if (devices[key] !== item) return;
            meterNode.getByteTimeDomainData(bytes);
            meter.value = Math.min(
              1,
              Math.sqrt(bytes.reduce((n, b) => n + (b - 128) ** 2, 0) / bytes.length) / 35,
            );
            item.raf = requestAnimationFrame(draw);
          };
          meter.hidden = false;
          draw();
        }
        if (item !== devices[key]) return;
        btn.disabled = false;
        btn.textContent = '停止检测';
        hint.textContent =
          key === 'video' ? '请检查画面是否清晰。' : '请说话，观察音量条是否变化。';
      } catch {
        if (item !== devices[key]) return;
        stop(key);
        hint.textContent = '未取得设备，请检查浏览器权限或设备占用。仍可体验课件。';
      }
    }
    $('xpCamera').onclick = (e) => toggle('video', e.currentTarget);
    $('xpMic').onclick = (e) => toggle('audio', e.currentTarget);
    let tone;
    $('xpBeep').onclick = async () => {
      try {
        tone?.close().catch(noOp);
        const a = (tone = audio()),
          osc = a.createOscillator(),
          g = a.createGain();
        await a.resume();
        if (tone !== a) return;
        g.gain.value = 0.06;
        osc.connect(g).connect(a.destination);
        osc.start();
        g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.52);
        osc.stop(a.currentTime + 0.55);
        osc.onended = () => {
          if (tone === a) {
            a.close();
            tone = null;
          }
        };
        hint.textContent = '听到短音即可。没有声音请检查系统输出。';
      } catch {
        hint.textContent = '当前浏览器未能播放提示音。';
      }
    };
    function release() {
      if (runActive) done('检测已中断，请保持前台后重试。');
      if (tone || devices.video || devices.audio) hint.textContent = '设备检测已停止。';
      tone?.close().catch(noOp);
      tone = null;
      stop('video');
      stop('audio');
    }
    function hide() {
      if (document.hidden) release();
    }
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', release);
    window.addEventListener('online', net);
    window.addEventListener('offline', net);
    return () => {
      release();
      player.removeAttribute('src');
      player.load();
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', release);
      window.removeEventListener('online', net);
      window.removeEventListener('offline', net);
    };
  }
  function view() {
    const [, page, id] = location.hash.split('/');
    if (page === 'cloud' || page === 'tencent') return cloudRoom();
    if (page === 'invite') return personal();
    if (page === 'check') return check(id);
    if (page === 'join') return join(id);
    if (page === 'create') create(id);
    else if (page === 'ready') ready(id || '');
    else lobby();
    return noOp;
  }
  return { view, parseCode, split, lookup, invite, copy, providerLink, quality };
})();
if (typeof module !== 'undefined') module.exports = Experience;
