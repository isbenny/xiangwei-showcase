// This editor intentionally has access only to demonstration course material, not class drafts.
const Social = (() => {
  const themes = [
    ['fieldnote', '备课便签'],
    ['blackboard', '黑板提问'],
    ['layers', '分层教学图'],
    ['showcase', '成品先看'],
    ['study-notes', '批注拆解'],
    ['editorial', '编辑特刊'],
    ['message', '对话诊断'],
    ['blueprint', '流程蓝图'],
    ['circle', '圈词大字'],
    ['bold', '反差实验'],
    ['notion', '行动清单'],
  ];
  const names = ['封面', '误区', '拆解', '细节', '自测', '解析'];
  const briefs = [
    {
      bad: '长 6 米、宽 4 米，围栏需要 6 × 4 ＝ 24 米？',
      good: '四条边加起来是 20 米。24 平方米是花圃的面积。',
      one: '圈出题目中的「围一圈」',
      two: '找出两条长和两条宽',
      three: '将四条边相加，单位写米',
      tip: '用手沿书本边缘描一圈，再用手掌摸摸封面。一个是边线，一个是整片。',
      share: '如果改成铺满草皮，应该怎样计算？单位也要跟着换吗？',
    },
    {
      bad: '客户发来订单号，就可以直接答应免费换新。',
      good: '先补充序列号和购买凭证，再核实保修范围及故障。',
      one: '记录设备和花屏现象',
      two: '补齐序列号及购买凭证',
      three: '核实保修范围和故障类型',
      tip: '缺少资料时，先说明需要补充什么。不要仓促承诺换新或直接拒保。',
      share: '请同伴扮演客户，只提供一张订单截图，你还需要问什么？',
    },
    {
      bad: 'x 从 3 变到 5，算出 y 等于 11，就把 11 当成增量。',
      good: '先算出两个函数值 7 和 11。它们相差 4，所以 y 增加 4。',
      one: '看清问的是函数值还是增量',
      two: '求出 x 变化了多少',
      three: '把变化量乘以斜率 2',
      tip: '常数项会影响函数值。但算增量时，前后的常数项会抵消。',
      share: '把常数项从 1 改成 3。函数值和增量会一起变吗？',
    },
  ];
  function plan(i, j, course, model, ex) {
    const [, q, body] = model.units[i][j],
      problem = ex[i];
    return {
      ...briefs[i],
      who: '向唯课堂 · ' + course.title,
      title: q,
      body,
      save: problem.save,
      hint: problem.hint,
      solution: problem.solution,
    };
  }
  function mount(i, trial) {
    const c = courses[i],
      frame = document.createElement('canvas'),
      v = document.createElement('video');
    frame.width = 960;
    frame.height = 540;
    const param = Number(location.hash.split('/')[3]),
      chapter = [0, 1, 2].includes(param) ? param : (Recap.focus(i) ?? 1);
    let active = true,
      issue = 0,
      urls = [],
      page = 0,
      story,
      ready = false,
      busy = false,
      manual = false;
    const qr = window.XWBoard?.trialCode(trial);
    function stamp(g, x, y, size) {
      if (!qr) return;
      const n = qr.getModuleCount(),
        cell = Math.floor(size / (n + 8));
      g.fillStyle = '#fff';
      g.fillRect(x, y, size, size);
      const inset = Math.floor((size - cell * n) / 2);
      g.fillStyle = '#112441';
      for (let a = 0; a < n; a++)
        for (let b = 0; b < n; b++)
          if (qr.isDark(a, b)) g.fillRect(x + inset + cell * b, y + inset + cell * a, cell, cell);
    }
    app.insertAdjacentHTML(
      'beforeend',
      `<div class="deskLine"><div class="tools"><a class="button" href="#clips/${i}">录播剪辑</a><b>小红书图文</b></div><select aria-label="图文课程" id="socialLesson">${courses.map((it, k) => `<option value="${k}" ${k === i ? 'selected' : ''}>${it.title}</option>`).join('')}</select></div>
 <div class="creator social">
 <section><h2>从讲义生成笔记</h2><p class="meta">使用示范讲义与微课截图。学生记录、讨论和教师私稿均不导入。</p>
 <label>选一个知识点<select id="topic">${Mentor.units[i].map((u, k) => `<option value="${k}" ${k === chapter ? 'selected' : ''}>${u[0]}</option>`).join('')}</select></label>
 <h3>图文模板</h3><div class="themePicker">${themes.map(([id, name]) => `<button data-template="${id}" aria-pressed="${id === 'fieldnote'}">${name}</button>`).join('')}</div>
 <label>封面标题<input id="postTitle" maxlength="25"></label>
 <label>知识点摘要<textarea rows="3" id="postBody" maxlength="70"></textarea></label>
 <details><summary>编辑内页讲解</summary>${Object.entries({
   bad: '误区',
   good: '解析',
   one: '步骤一',
   two: '步骤二',
   three: '步骤三',
   share: '互查任务',
   save: '自测题',
   hint: '提示',
   solution: '答案',
 })
   .map(
     ([id, title]) =>
       `<label>${title}<textarea rows="2" maxlength="${['one', 'two', 'three'].includes(id) ? 26 : 48}" data-part="${id}"></textarea></label>`,
   )
   .join('')}</details>
 </section>
 <section class="paper"><div class="line"><h2>套图预览</h2><small>1080 × 1440</small></div>
 <div class="mock"><canvas id="notePreview" width="1080" height="1440" aria-label="图文预览"></canvas></div>
 <div class="pageStrip">${names.map((s, k) => `<button data-page="${k}" aria-pressed="${k === 0}"><canvas aria-hidden="true" width="111" height="148"></canvas>${s}</button>`).join('')}</div>
 <div class="line"><button id="goBack">上一张</button><small id="pageNum"></small><button id="goNext">下一张</button></div></section>
 <section class="exportDesk"><h2>发布草稿</h2>
 <label>小红书配文<textarea rows="10" maxlength="900" id="copyBody"></textarea></label>
 <div class="tools"><button id="toClip">复制配文</button><button class="lite" id="toText">保存文案</button></div>
 <label class="addQR"><input type="checkbox" id="qrAdd" checked>末页附免费示范课二维码</label>
 <button class="btn" id="makeAlbum" disabled>生成 6 张图文</button>
 <div class="meta" role="status" id="albumStatus">正在读取微课画面…</div>
 <div class="tools"><a class="btn" id="albumZip" hidden>下载整套 ZIP</a><a class="button" id="albumPage" hidden>下载当前 PNG</a></div>
 <small>仅生成本地草稿。分享前请确认课程传播授权，核对答案并检查平台对二维码的要求。</small>
 </section></div>`,
    );
    const root = app.querySelector('.social'),
      out = $('notePreview'),
      make = $('makeAlbum'),
      which = $('topic'),
      status = $('albumStatus');
    let theme = themes[0][0];
    const images = names.map(() => document.createElement('canvas'));
    const each = (selector, fn) => root.querySelectorAll(selector).forEach(fn);
    function release() {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls = [];
      $('albumPage').hidden = $('albumZip').hidden = true;
    }
    function invalidate() {
      issue++;
      release();
      status.textContent = '';
    }
    function flip(k) {
      page = k;
      out.getContext('2d').drawImage(images[k], 0, 0, 1080, 1440);
      $('goBack').disabled = k === 0;
      $('goNext').disabled = k === 5;
      $('pageNum').textContent = k + 1 + ' / 6　' + names[k];
      each('[data-page]', (b, n) => b.setAttribute('aria-pressed', n === k));
      if (urls.length === 7) {
        $('albumPage').href = urls[k];
        $('albumPage').download = 'note-0' + (k + 1) + '.png';
      }
    }
    function caption() {
      if (!manual)
        $('copyBody').value = [
          story.title,
          '',
          story.body,
          '',
          ...['one', 'two', 'three'].map((key, k) => k + 1 + '. ' + story[key]),
          '',
          story.save,
          '最后一张有解析，先试一次再翻页。',
          '',
          '#向唯课堂 #' + c.title + ' #学习笔记',
        ].join('\n');
    }
    function render() {
      invalidate();
      make.disabled = true;
      story.title = $('postTitle').value.trim();
      story.body = $('postBody').value.trim();
      each('[data-part]', (e) => (story[e.dataset.part] = e.value.trim()));
      caption();
      if (!ready) {
        status.textContent = '正在读取微课画面…';
        return;
      }
      if (Object.values(story).some((val) => !val)) {
        status.textContent = '请补全标题和内页文字。';
        return;
      }
      const f = {
        a: story.title,
        b: story.title,
        how: story.solution,
        limit: $('qrAdd').checked ? '扫码体验向唯免费课' : '回到原题，试着讲给同学听。',
      };
      const s = { ...story, theme, tip: story.body };
      try {
        each('[data-page]', (b, n) => {
          const img = images[n];
          img.width = 1080;
          img.height = 1440;
          paintLessonCard(
            img,
            n ? '0' + (n + 1) : 'A',
            f,
            s,
            frame,
            $('qrAdd').checked ? stamp : null,
          );
          b.querySelector('canvas').getContext('2d').drawImage(img, 0, 0, 111, 148);
        });
        flip(page);
        make.disabled = false;
        status.textContent = '已排好 6 页，可逐张查看。';
      } catch {
        status.textContent = '当前文字无法排下，请缩短内容或更换模板。';
      }
    }
    function pick() {
      const j = Number(which.value);
      story = plan(i, j, c, Mentor, Recap.exercises);
      manual = false;
      page = 0;
      ready = false;
      $('postTitle').value = story.title;
      $('postBody').value = story.body;
      each('[data-part]', (el) => (el.value = story[el.dataset.part]));
      render();
      if (v.readyState >= 1) v.currentTime = [6, 13, 19][j];
    }
    function snapshot() {
      if (
        !active ||
        v.readyState < 2 ||
        Math.abs(v.currentTime - [6, 13, 19][Number(which.value)]) > 0.2
      )
        return;
      frame.getContext('2d').drawImage(v, 0, 0, 960, 540);
      ready = true;
      render();
    }
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.onloadedmetadata = () => {
      if (active) v.currentTime = [6, 13, 19][Number(which.value)];
    };
    v.onseeked = snapshot;
    v.onerror = () => {
      if (active) status.textContent = '示范微课读取失败，请刷新重试。';
    };
    async function load() {
      const file = await courseVideo(i);
      if (!active) {
        if (file.startsWith('blob:')) URL.revokeObjectURL(file);
        return;
      }
      v.src = file;
    }
    $('socialLesson').onchange = (e) => (location.hash = 'clips/' + e.target.value + '/xhs');
    each(
      '[data-template]',
      (b) =>
        (b.onclick = () => {
          theme = b.dataset.template;
          page = 0;
          each('[data-template]', (btn) => btn.setAttribute('aria-pressed', btn === b));
          render();
        }),
    );
    each('[data-page]', (b, n) => (b.onclick = () => flip(n)));
    $('goBack').onclick = () => flip(Math.max(0, page - 1));
    $('goNext').onclick = () => flip(Math.min(5, page + 1));
    which.onchange = pick;
    each(
      'input,textarea',
      (el) =>
        (el.oninput =
          el.id === 'copyBody'
            ? () => {
                manual = true;
                invalidate();
                if (busy) render();
              }
            : render),
    );
    $('toText').onclick = () => download('note-caption.txt', $('copyBody').value);
    $('toClip').onclick = async () => {
      try {
        await navigator.clipboard.writeText($('copyBody').value);
        status.textContent = '配文已复制。';
      } catch {
        $('copyBody').select();
        status.textContent = '请手动复制已选内容。';
      }
    };
    make.onclick = async () => {
      if (busy) return;
      if (!$('copyBody').value.trim()) {
        status.textContent = '请填写配文。';
        return;
      }
      invalidate();
      const token = issue;
      busy = true;
      make.disabled = true;
      try {
        const files = [];
        for (let k = 0; k < images.length; k++) {
          status.textContent = '正在生成第 ' + (k + 1) + ' 张…';
          const blob = await new Promise((resolve) => images[k].toBlob(resolve, 'image/png'));
          const data = new Uint8Array(await blob.arrayBuffer());
          if (!active || token !== issue) return;
          files.push({ file: 'note-0' + (k + 1) + '.png', data });
          urls.push(URL.createObjectURL(blob));
        }
        files.push({ file: 'caption.txt', data: $('copyBody').value });
        const archive = lessonZip(files),
          link = $('albumZip');
        link.href = URL.createObjectURL(archive);
        urls.push(link.href);
        link.download = 'xiangwei-notes-' + (i + 1) + '-' + theme + '.zip';
        link.hidden = $('albumPage').hidden = false;
        flip(page);
        status.textContent =
          '6 张 PNG 和配文已打包，' + (archive.size / 1048576).toFixed(1) + ' MB。';
      } catch {
        if (active) {
          release();
          status.textContent = '生成失败，请重试。';
        }
      } finally {
        busy = false;
        if (active && token === issue) make.disabled = false;
      }
    };
    pick();
    load();
    return () => {
      active = false;
      release();
      v.onseeked = v.onerror = v.onloadedmetadata = null;
      if (v.src.startsWith('blob:')) URL.revokeObjectURL(v.src);
      v.removeAttribute('src');
      v.load();
    };
  }
  return { mount, plan, themes };
})();
if (typeof module !== 'undefined') module.exports = Social;
