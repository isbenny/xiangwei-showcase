// Load the very small sample into a seekable blob even on servers without byte ranges.
async function courseVideo(i) {
  if (window.offlineClips?.[i]) return window.offlineClips[i];
  const path = 'lesson' + i + '.mp4?v=140';
  try {
    const r = await fetch(path);
    if (r.ok) return URL.createObjectURL(await r.blob());
  } catch {}
  return path;
}
// All rendering is local. Only the lesson canvas is used as a source, never the roster or chat.
const Creation = (() => {
  const trial = 'https://isbenny.github.io/xiangwei-showcase/classroom.html?v=1.8#tour';
  const palettes = [
    ['#101e43', '#9fe2ff', '#3268df'],
    ['#062e34', '#a2f6ce', '#197c76'],
    ['#2a1a47', '#ebbcff', '#8351d4'],
  ];

  function poster(canvas, v, i, hook, body, ratio, code, cta = '扫码体验免费课') {
    const g = canvas.getContext('2d'),
      [bg, accent, color] = palettes[i];
    const h = (canvas.height * 720) / canvas.width,
      compact = h < 1100;
    g.setTransform(canvas.width / 720, 0, 0, canvas.width / 720, 0, 0);
    g.fillStyle = bg;
    g.fillRect(0, 0, 720, h);
    const font = (size, weight) => `${weight} ${size}px "PingFang SC","Microsoft YaHei",sans-serif`;
    function text(value, x, y, size, fill = 'white', weight = 500, width = 620) {
      g.fillStyle = fill;
      g.font = font(size, weight);
      g.fillText(value, x, y, width);
    }
    function block(value, y, size, max, width = 618) {
      while (size > 24 && value.length > 0) {
        g.font = font(size, 600);
        if (g.measureText(value).width < width * max - 32) break;
        size--;
      }
      g.font = font(size, 600);
      const lines = [];
      let line = '';
      const balanced =
        y < 250 && g.measureText(value).width > width
          ? Math.min(width, g.measureText(value).width * 0.56 + 18)
          : width;
      for (const ch of value) {
        if (g.measureText(line + ch).width > balanced) {
          lines.push(line);
          line = '';
        }
        line += ch;
      }
      if (line) lines.push(line);
      lines
        .slice(0, max)
        .forEach((l, k) =>
          text(
            k === max - 1 && lines.length > max ? l.slice(0, -1) + '…' : l,
            48,
            y + k * size * 1.35,
            size,
            'white',
            600,
            width,
          ),
        );
    }
    g.fillStyle = color;
    g.fillRect(48, 37, 10, 26);
    text('向唯课堂    /    ' + courses[i].title, 75, 60, 24, accent, 550);
    text('0' + (i + 1) + '   /   03', 555, 60, 22, accent);
    const top = compact ? 223 : 309;
    for (let n = 0; n < 13; n++) {
      g.strokeStyle = accent + '28';
      g.beginPath();
      g.arc(672, top + 80, 105 + n * 12, Math.PI, Math.PI * 2);
      g.stroke();
    }
    block(hook, compact ? 128 : 163, compact ? 42 : 52, 2);
    g.save();
    g.beginPath();
    g.roundRect(36, top, 648, 365, 15);
    g.clip();
    g.fillStyle = color;
    g.fillRect(36, top, 648, 365);
    if (v.readyState >= 2) g.drawImage(v, 36, top, 648, 365);
    else text('正在加载录播…', 245, top + 190, 24);
    g.restore();
    if (!compact) {
      g.fillStyle = '#ffffff24';
      g.fillRect(45, top + 393, 630, 4);
      g.fillStyle = accent;
      g.fillRect(45, top + 393, 630 * ratio, 4);
    }
    text('知识点回顾', 48, top + (compact ? 416 : 466), 23, accent);
    block(body, top + (compact ? 461 : 530), compact ? 24 : 29, compact ? 4 : 5);
    const y = h - 165;
    g.fillStyle = '#ffffff39';
    g.fillRect(48, y, 624, 1);
    text(cta, 48, y + 59, 30, 'white', 650);
    text('湖南向唯科技有限公司', 48, y + 104, 21, accent);
    if (code) {
      const count = code.getModuleCount(),
        cell = 3,
        w = (count + 8) * cell,
        x = 671 - w,
        topQR = y + (164 - w) / 2;
      g.fillStyle = '#fff';
      g.fillRect(x, Math.floor(topQR), w, w);
      g.fillStyle = '#030b24';
      for (let a = 0; a < count; a++)
        for (let b = 0; b < count; b++)
          if (code.isDark(a, b))
            g.fillRect(x + (b + 4) * cell, Math.floor(topQR) + (a + 4) * cell, cell, cell);
    }
  }
  function mount(i) {
    if (location.hash.split('/')[2] === 'xhs') return Social.mount(i, trial);
    const c = courses[i],
      cuts = Mentor.cuts(i);
    let alive = true,
      recordings = [],
      movieURL = '',
      inputURL = '',
      loading = 0,
      raf = 0,
      start = 0,
      end = 0,
      limit = 21,
      working = false,
      mode = 'video',
      source = null,
      abortJob,
      captionManual = false;
    const code = window.XWBoard?.trialCode(trial);
    app.insertAdjacentHTML(
      'beforeend',
      `<div class="deskLine"><div class="tools"><b>录播剪辑</b><a id="toAlbum" class="button" href="#clips/${i}/xhs">小红书图文 · 6 页 →</a></div><select aria-label="创作课程" id="editLesson">${courses.map((x, j) => `<option value="${j}" ${j === i ? 'selected' : ''}>${x.title}</option>`).join('')}</select></div>
 <div class="creator">
 <section class="cutDesk"><div class="line"><h2>原始录播</h2><select aria-label="剪辑来源" id="sourceClip"><option>示范微课 · 21 秒</option></select></div>
 <video aria-label="剪辑原片" muted playsinline preload="auto" id="film"></video>
 <div class="line filmBar"><button id="playCut">播放选段</button><small id="position">00:00</small><small id="duration"></small></div>
 <div class="rail"><i id="trim"></i><b id="cursor"></b></div>
 <div class="trimFields"><label>起点（秒）<input type="number" id="inPoint" step="0.1" min="0" aria-label="起点秒数"></label><label>终点（秒）<input type="number" id="outPoint" step="0.1" min="0" aria-label="终点秒数"></label></div>
 <h3>智能选段</h3><p id="reason"></p>
 <div id="cutChoices"></div>
 <form id="findClip"><input aria-label="选段主题" maxlength="80" placeholder="说说想剪什么，例如「${cuts[2].hook}」"><button>匹配讲解</button></form>
 </section>
 <section class="paper"><div class="line"><h2>成片预览</h2><div class="switcher"><button id="filmMode" aria-pressed="true">9:16</button><button id="postMode" aria-pressed="false">3:4</button></div></div>
 <div class="mock"><canvas width="720" height="1280" aria-label="竖屏成片" id="preview"></canvas><video id="finalFilm" aria-label="已导出短片" playsinline controls hidden></video></div>
 <small id="previewHint">竖屏短片 · 无音轨</small></section>
 <section class="exportDesk"><h2>发布草稿</h2><div class="switcher"><button id="videoCopy" aria-pressed="true">短视频</button><button id="socialCopy" aria-pressed="false">单张图文</button></div>
 <label>封面标题<input id="hook" maxlength="22"></label>
 <label>知识点摘要<textarea id="summaryCut" rows="3" maxlength="70"></textarea></label>
 <label>配文<textarea id="captionCut" aria-label="社交平台配文" rows="5" maxlength="480"></textarea></label>
 <div class="tools"><button id="copyText" class="lite">复制配文</button><button id="saveTextCut" class="lite">保存文案</button></div>
 <button class="btn" id="createAsset" disabled>生成短视频</button>
 <div id="resultCut" role="status"></div>
 <button id="cancelCut" hidden>取消生成</button>
 <div class="tools"><a id="saveCut" class="btn" hidden>下载成品</a><button id="shareCut" hidden>系统分享</button></div>
 <small>仅在本机制作。二维码指向免费示范课，分享前请核对内容和传播权限。不会自动发帖。</small></section></div>`,
    );
    const v = $('film'),
      canvas = $('preview'),
      result = $('resultCut'),
      preview = $('finalFilm'),
      button = $('createAsset'),
      picker = $('sourceClip');
    const fields = [$('inPoint'), $('outPoint')];
    const say = (t) => (result.textContent = t);
    const inBounds = () =>
      Number.isFinite(start) &&
      Number.isFinite(end) &&
      start >= 0 &&
      end <= limit + 0.001 &&
      end - start >= 0.5 &&
      end - start <= 30.001;
    const draw = () => {
      if (!alive) return;
      const current = v.currentTime;
      const relative = Math.max(0, Math.min(1, (current - start) / (end - start || 1))) || 0;
      $('position').textContent = Journey.time(current);
      $('cursor').style.left = Math.min(100, (current * 100) / limit) + '%';
      poster(canvas, v, i, $('hook').value, $('summaryCut').value, relative, code);
    };
    function clearAsset() {
      if (movieURL) {
        URL.revokeObjectURL(movieURL);
        movieURL = '';
      }
      preview.pause();
      preview.removeAttribute('src');
      preview.hidden = true;
      canvas.hidden = false;
      $('saveCut').hidden = $('shareCut').hidden = true;
      say('');
    }
    function updateText() {
      if (!captionManual)
        $('captionCut').value = [
          $('hook').value,
          mode === 'video' ? '这段课用一个例子讲清楚。' : '课堂笔记｜' + c.title,
          $('summaryCut').value,
          '试一试　' + c.question,
          '免费课 ' + trial,
          '#向唯课堂 #' + c.title,
        ].join('\n');
    }
    function stop() {
      cancelAnimationFrame(raf);
      v.pause();
      if (alive) $('playCut').textContent = '播放选段';
    }
    function update() {
      stop();
      clearAsset();
      start = fields[0].valueAsNumber;
      end = fields[1].valueAsNumber;
      button.disabled = !inBounds() || v.readyState < 2;
      $('playCut').disabled = !inBounds() || v.readyState < 2;
      $('duration').textContent = inBounds() ? (end - start).toFixed(1) + ' 秒' : '范围无效';
      if (!inBounds()) {
        say('请选择原片范围内 0.5 至 30 秒的片段。');
        return;
      }
      $('trim').style.left = (100 * start) / limit + '%';
      $('trim').style.width = (100 * (end - start)) / limit + '%';
      if (v.readyState >= 1) {
        v.currentTime = start;
        button.disabled = $('playCut').disabled = v.seeking || v.readyState < 2;
      }
      draw();
    }
    function choose(j, reason) {
      $('toAlbum').href = '#clips/' + i + '/xhs/' + j;
      const piece = cuts[j],
        bounds = source ? Mentor.highlight(source.markers, limit) : piece;
      if (!bounds) return;
      fields[0].value = (Math.floor(bounds.start * 10) / 10).toFixed(1);
      fields[1].value = (Math.floor(bounds.end * 10) / 10).toFixed(1);
      $('hook').value = piece.hook;
      $('summaryCut').value = piece.body;
      captionManual = false;
      $('reason').textContent = source
        ? '根据课堂事件定位「' + bounds.reason + '」。标题和摘要取自课程讲义，请核对原片。'
        : reason;
      $('cutChoices')
        .querySelectorAll('button')
        .forEach((el, k) => el.setAttribute('aria-pressed', j === k));
      updateText();
      update();
    }
    async function loadSource() {
      const ticket = ++loading;
      stop();
      clearAsset();
      button.disabled = true;
      $('playCut').disabled = true;
      if (inputURL) URL.revokeObjectURL(inputURL);
      source = recordings[picker.selectedIndex - 1] || null;
      const path = source ? URL.createObjectURL(source.blob) : await courseVideo(i);
      if (ticket !== loading || !alive) {
        if (path.startsWith('blob:')) URL.revokeObjectURL(path);
        return;
      }
      inputURL = path.startsWith('blob:') ? path : '';
      v.src = path;
      $('cutChoices').hidden = $('findClip').hidden = !!source;
      limit = source?.duration || 21;
      say('正在读取录播…');
    }
    v.onloadedmetadata = () => {
      if (Number.isFinite(v.duration)) limit = v.duration;
      else if (!source?.duration) {
        v.currentTime = 1e6;
        return;
      }
      init();
    };
    v.ondurationchange = () => {
      if (source && !source.duration && Number.isFinite(v.duration) && v.duration > 0) {
        limit = v.duration;
        init();
      }
    };
    function init() {
      if (working) return;
      fields.forEach((el) => (el.max = limit.toFixed(1)));
      const focus = Recap.focus(i);
      choose(
        focus ?? 1,
        focus !== undefined
          ? '按本次课堂小结推荐，可手动切换讲解。'
          : '首选例题与知识点解析。也可按主题查找片段。',
      );
    }
    v.oncanplay =
      v.onloadeddata =
      v.onseeked =
        () => {
          draw();
          if (!working && !v.seeking && v.readyState >= 2)
            button.disabled = $('playCut').disabled = !inBounds();
        };
    v.onerror = () => {
      say('无法解码这段视频，请切换到示范微课。');
      button.disabled = true;
    };
    $('cutChoices').innerHTML = cuts
      .map(
        (f, j) =>
          `<button data-cut="${j}"><b>${f.label}</b><small>${Journey.time(f.start)} – ${Journey.time(f.end)}</small></button>`,
      )
      .join('');
    $('cutChoices')
      .querySelectorAll('button')
      .forEach((b, j) => (b.onclick = () => choose(j, '已切换到「' + cuts[j].label + '」。')));
    $('findClip').onsubmit = (e) => {
      e.preventDefault();
      const j = Mentor.predict[i]($('findClip').querySelector('input').value);
      if (j < 0) {
        $('reason').textContent = '没有找到可靠匹配，请手选原片范围。';
        return;
      }
      choose(j, '已根据主题匹配「' + cuts[j].label + '」，并同步标题与摘要。');
    };
    fields.forEach((el) => (el.oninput = update));
    $('captionCut').oninput = () => {
      captionManual = true;
    };
    for (const id of ['hook', 'summaryCut'])
      $(id).oninput = () => {
        clearAsset();
        updateText();
        draw();
      };
    $('copyText').onclick = async () => {
      try {
        await navigator.clipboard.writeText($('captionCut').value);
        say('配文已复制。');
      } catch {
        $('captionCut').select();
        say('请手动复制已选中的配文。');
      }
    };
    $('saveTextCut').onclick = () =>
      download('lesson-' + i + '-caption.txt', $('captionCut').value);
    function switchMode(next) {
      mode = next;
      stop();
      clearAsset();
      canvas.width = next === 'video' ? 720 : 1080;
      canvas.height = next === 'video' ? 1280 : 1440;
      $('previewHint').textContent = next === 'video' ? '竖屏短片 · 无音轨' : '知识卡 · PNG';
      for (const id of ['filmMode', 'videoCopy', 'postMode', 'socialCopy'])
        $(id).setAttribute(
          'aria-pressed',
          String((id === 'filmMode' || id === 'videoCopy') === (next === 'video')),
        );
      button.textContent = next === 'video' ? '生成短视频' : '生成图文卡';
      updateText();
      draw();
    }
    $('filmMode').onclick = $('videoCopy').onclick = () => switchMode('video');
    $('postMode').onclick = $('socialCopy').onclick = () => switchMode('post');
    function play(onEnd) {
      const tick = () => {
        if (!alive) return;
        draw();
        if (working && v.currentTime < start - 0.3) {
          abortJob?.();
          say('片段起点不准确，请重试。');
          return;
        }
        if (v.ended || v.currentTime >= end - 0.02) {
          stop();
          onEnd?.();
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      v.play()
        .then(() => {
          if (!alive || v.paused) return;
          $('playCut').textContent = '暂停';
          tick();
        })
        .catch(() => {
          if (alive) {
            say('播放未启动，请重试。');
            abortJob?.();
          }
        });
    }
    $('playCut').onclick = () => {
      if (!v.paused) {
        stop();
        return;
      }
      if (v.currentTime >= end - 0.04 || v.currentTime < start) v.currentTime = start;
      play();
    };
    function lock(flag) {
      working = flag;
      app
        .querySelectorAll(
          '.creator input,.creator button,.creator textarea,.creator select,#editLesson',
        )
        .forEach((el) => (el.disabled = flag));
      $('cancelCut').hidden = !flag;
      $('cancelCut').disabled = false;
    }
    function deliver(blob, ext) {
      if (!alive) return;
      lock(false);
      abortJob = null;
      if (!blob?.size) {
        say('没有生成内容，请用 Chrome 重试。');
        return;
      }
      const name =
        'xiangwei-lesson-' +
        (i + 1) +
        '-' +
        Math.round(start * 10) +
        '-' +
        Math.round(end * 10) +
        '.' +
        ext;
      movieURL = URL.createObjectURL(blob);
      const link = $('saveCut');
      link.hidden = false;
      link.href = movieURL;
      link.download = name;
      link.textContent = '下载 ' + ext.toUpperCase();
      if (ext !== 'png') {
        preview.src = movieURL;
        preview.hidden = false;
        canvas.hidden = true;
      }
      const file = new File([blob], name, { type: blob.type });
      $('shareCut').hidden = !navigator.canShare?.({ files: [file] });
      $('shareCut').onclick = async () => {
        try {
          await navigator.share({ files: [file], text: $('captionCut').value });
        } catch {
          say('未完成分享，仍可下载素材。');
        }
      };
      say('已生成 ' + (blob.size / 1024).toFixed(0) + ' KB，核对后再分享。');
    }
    button.onclick = async () => {
      if (working || !inBounds() || !$('hook').value.trim() || !$('summaryCut').value.trim())
        return say('请补充标题、摘要及有效时间范围。');
      stop();
      clearAsset();
      lock(true);
      if (mode === 'post') {
        draw();
        $('cancelCut').hidden = true;
        canvas.toBlob((blob) => deliver(blob, 'png'));
        return;
      }
      let stream,
        mr,
        aborted = false,
        timeout;
      function visibility() {
        if (document.hidden && alive && !aborted) {
          abortJob?.();
          say('页面已离开前台，请保持窗口可见并重新生成。');
        }
      }
      function clean() {
        document.removeEventListener('visibilitychange', visibility);
        clearTimeout(timeout);
        stop();
        stream?.getTracks().forEach((t) => t.stop());
      }
      abortJob = () => {
        aborted = true;
        clean();
        if (mr?.state === 'recording') mr.stop();
        if (alive) {
          lock(false);
          say('已停止生成，可调整后重试。');
        }
      };
      $('cancelCut').onclick = abortJob;
      try {
        const mime = [
          'video/mp4;codecs=avc1.42001f',
          'video/mp4',
          'video/webm;codecs=vp8',
          'video/webm',
        ].find((t) => MediaRecorder.isTypeSupported(t));
        if (!mime || !canvas.captureStream) throw Error();
        if (Math.abs(v.currentTime - start) > 0.02 || v.seeking) {
          await new Promise((resolve, reject) => {
            const timer = setTimeout(reject, 4500);
            v.addEventListener(
              'seeked',
              () => {
                clearTimeout(timer);
                resolve();
              },
              { once: true },
            );
            v.currentTime = start;
          });
        }
        if (aborted || !alive) return;
        if (Math.abs(v.currentTime - start) > 0.21 || v.readyState < 2) {
          abortJob();
          say('定位失败，请重新选择片段。');
          return;
        }
        draw();
        stream = canvas.captureStream(24);
        mr = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2700000 });
        const parts = [];
        mr.ondataavailable = (e) => {
          if (e.data.size) parts.push(e.data);
        };
        mr.onerror = () => {
          abortJob?.();
        };
        mr.onstop = () => {
          if (aborted || !alive) return;
          clean();
          if (!aborted && alive)
            deliver(
              new Blob(parts, { type: mr.mimeType }),
              mime.startsWith('video/mp4') ? 'mp4' : 'webm',
            );
        };
        say('正在生成，请保持页面在前台，约需 ' + Math.ceil(end - start - 0.001) + ' 秒。');
        timeout = setTimeout(() => abortJob?.(), (end - start + 10) * 1000);
        document.addEventListener('visibilitychange', visibility);
        mr.start(500);
        play(() => {
          if (mr.state === 'recording') mr.stop();
        });
      } catch {
        abortJob?.();
        say('浏览器暂不支持视频编码，请用桌面 Chrome 或导出图文。');
      }
    };
    $('editLesson').onchange = (e) => (location.hash = 'clips/' + e.target.value);
    picker.onchange = loadSource;
    loadSource();
    readClips(i).then((list) => {
      if (!alive) return;
      recordings = list;
      list.forEach((x) =>
        picker.add(
          new Option(
            '本地课堂 · ' +
              new Date(x.time).toLocaleTimeString('zh-CN', { timeZone: 'Asia/Shanghai' }),
          ),
        ),
      );
      if (location.hash.endsWith('/recent') && list.length && !working) {
        picker.selectedIndex = 1;
        loadSource();
      }
    });
    return () => {
      alive = false;
      abortJob?.();
      stop();
      v.oncanplay =
        v.onloadedmetadata =
        v.onloadeddata =
        v.ondurationchange =
        v.onseeked =
        v.onerror =
          null;
      v.removeAttribute('src');
      v.load();
      preview.pause();
      if (movieURL) URL.revokeObjectURL(movieURL);
      if (inputURL) URL.revokeObjectURL(inputURL);
    };
  }
  return { mount, poster };
})();
