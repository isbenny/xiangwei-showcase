// Marketing workflows use only the three public demo excerpts. No learner data or platform tokens.
const Matrix = (() => {
  const channels = [
    ['xhs', '小红书', '六页笔记', '小红书图文', '书'],
    ['zh', '知乎', '问答长文', '知乎图文', '知'],
    ['dy', '抖音', '竖屏短片', '抖音视频', '抖'],
    ['bl', 'B 站', '横屏精讲', 'B 站视频', 'B'],
  ];
  const presets = [
    ['课堂官方号', '课程教研号'],
    ['讲师专栏', '机构答疑号'],
    ['课堂精选', '讲师说题'],
    ['课程频道', '教研工作室'],
  ];
  const identifiers = ['xhs', 'zhihu', 'douyin', 'bilibili'];
  function plan(selection, networks, theme, chapter, library) {
    const jobs = [];
    library.forEach(({ title, topic, story, units }, i) => {
      if (!selection.includes(i)) return;
      const [point, hook, summary] = units[chapter];
      const paragraphs = units.map(([k, , answer], j) => j + 1 + ' · ' + k + '\n' + answer);
      const script = [
        [
          hook,
          [
            summary,
            '容易出错的地方\n' + story.bad + '\n' + story.good,
            '试着做一遍\n' + story.save,
            '#' + title + ' #知识分享',
          ].join('\n\n'),
        ],
        [
          hook,
          [
            story.good,
            ...paragraphs,
            '如何确认自己已经理解？\n' + story.save + '\n' + story.hint + '\n' + story.solution,
          ].join('\n\n'),
        ],
        [hook, summary + '\n\n' + story.share + '\n#' + title + ' #课堂切片'],
        [
          topic + '｜' + point,
          [
            summary,
            '本节内容\n' + units.map(([name]) => name).join('  /  '),
            '课后自测\n' + story.save,
          ].join('\n\n'),
        ],
      ];
      channels.forEach(([channel, label, format], idx) => {
        if (!networks.includes(channel)) return;
        jobs.push({
          key: i + '-' + channel,
          path: 'course-' + (i + 1) + '/' + channel,
          i,
          idx,
          topic,
          story,
          channel,
          label,
          theme,
          summary,
          title: script[idx][0],
          caption: script[idx][1],
          film: idx > 1,
          pages: [6, 1, 0, 0][idx],
          format,
          start: [0, 4, 8][chapter],
          end: [13, 17, 21][chapter],
        });
      });
    });
    return jobs;
  }
  function source(query, i) {
    const q = new URLSearchParams(query),
      batch = q.get('utm_campaign'),
      idx = identifiers.indexOf(q.get('utm_source'));
    if (idx < 0 || !/^XW-[A-Z0-9]{6,14}$/.test(batch) || ![0, 1, 2].includes(i)) return null;
    const ref = q.get('utm_content');
    const slot = [1, 2].find((n) => ref === identifiers[idx] + '-' + n + '-' + i);
    if (!slot) return null;
    return { key: 'xw-trial-' + batch + '-' + ref, label: channels[idx][1] + ' · 账号 ' + slot };
  }
  function signal(ref, event) {
    if (!ref) return '';
    try {
      const prior = localStorage.getItem(ref.key);
      if (event && prior !== 'intent') localStorage.setItem(ref.key, event);
      const current = localStorage.getItem(ref.key);
      return current === 'intent' ? '已留意向' : current === 'play' ? '已试听' : '未试听';
    } catch {
      return '记录不可用';
    }
  }
  function previewLink(r) {
    const target = new URL(r.link);
    return '?' + target.searchParams.toString() + target.hash;
  }
  function dispatch(jobs, accounts, batch) {
    return jobs.flatMap((j) =>
      accounts
        .filter((a) => a.channel === j.channel && a.enabled)
        .map((a) => {
          const ref = identifiers[j.idx] + '-' + (a.slot + 1);
          const params = new URLSearchParams({
            utm_source: identifiers[j.idx],
            utm_medium: j.film ? 'video' : 'article',
            utm_campaign: batch,
            utm_content: ref + '-' + j.i,
          });
          const link =
            'https://isbenny.github.io/xiangwei-showcase/classroom.html?' +
            params +
            '#experience/scene/replay/' +
            j.i;
          const caption =
            (a.slot === 1
              ? [
                  '备课提醒：先展示问题，让学生独立尝试，再翻到解析页。',
                  '先想想自己在哪一步遇到了困难，再对照下文的步骤。',
                  '先暂停，试着说出下一步，再看讲解。',
                  '看完后，试着用自己的话讲给同学听。',
                ][j.idx] + '\n\n'
              : '') + j.caption;
          return {
            course: j.i,
            channel: j.channel,
            label: j.label,
            account: a.name.trim(),
            slot: a.slot,
            title: j.title,
            topic: j.topic,
            caption,
            link,
            path: j.path,
            batch,
            state: '演练完成 · 未外发',
          };
        }),
    );
  }
  function validate(jobs, accounts) {
    if (!jobs.length) return '请至少选一节课和一个平台。';
    if (jobs.some((j) => !j.title.trim() || !j.caption.trim()))
      return '有素材缺少标题或正文，请先补全。';
    for (const job of jobs) {
      const list = accounts
        .filter((a) => a.enabled && a.channel === job.channel)
        .map((a) => a.name.trim());
      if (!list.length) return '请为' + job.label + '选择至少一个演示账号。';
      if (list.some((n) => !n)) return '请填写' + job.label + '账号别名。';
      if (new Set(list).size !== list.length) return job.label + '的两个账号别名需要区分。';
    }
    return '';
  }
  const manifest = (rows) =>
    XW.csv([
      ['批次', '平台', '账号别名', '课程', '标题', '素材目录', '试听链接', '状态'],
      ...rows.map((r) => [r.batch, r.label, r.account, r.topic, r.title, r.path, r.link, r.state]),
    ]);
  const fileText = (r) =>
    [r.title, r.caption, '试听入口（请按发布渠道要求选用）', r.link].join('\n\n');
  const badge = (n) =>
    `<i aria-hidden="true" class="netBadge ${channels[n][0]}">${channels[n][4]}</i>`;
  const key = 'xw-matrix-18';
  function mount() {
    const current = location.hash.split('/')[1];
    const start = /^[012]$/.test(current) ? +current : 0;
    const accounts = channels.flatMap(([channel], n) =>
      presets[n].map((name, slot) => ({ name, enabled: !slot, slot, channel })),
    );
    let jobs = [],
      selected = 0,
      page = 0,
      preview,
      build,
      url = '',
      files = [],
      rows = [],
      batch = '',
      history = [],
      busy = false,
      active = true;
    let step = 0;
    try {
      const data = JSON.parse(sessionStorage.getItem(key) || '[]');
      if (Array.isArray(data))
        history = data.filter(
          (r) =>
            r &&
            typeof r.link === 'string' &&
            r.link.startsWith('https://isbenny.github.io/xiangwei-showcase/classroom.html?') &&
            channels.some((c) => c[0] === r.channel) &&
            typeof r.caption === 'string',
        );
    } catch {}
    const labels = ['素材制作', '账号分发', '分发记录'];
    app.innerHTML = `<div class="hubPage matrix">
     <div class="hubHead"><div><h1>GEO 招生</h1><p>从课堂内容制作图文和短视频，按账号分发到对应的试听入口。</p></div>
     <div class="tools"><a class="campAction" href="https://isbenny.github.io/xiangwei-showcase/film/" target="_blank" rel="noopener">有声短视频工坊 ↗</a><a class="campLink" href="#geo/faq">公开课问答页 ↗</a><a class="castLink" href="#clips/${start}">单独剪辑</a></div></div>
     <div class="mxTabs">${labels.map((label, n) => `<button data-step="${n}"><small>0${n + 1}</small>${label}</button>`).join('')}<span>本机演练 · 不连接社交账号</span></div>
     <div id="mxCreate" class="mxGrid">
       <section class="mxPanel mxConfig"><h2>选择课程 <small>可多选</small></h2>
       ${courses.map((c, n) => `<label class="mxCheck"><input type="checkbox" data-lesson="${n}" ${n === start ? 'checked' : ''}><span>${c.topic}<small>${c.title} · 示范片段</small></span></label>`).join('')}
       <div class="mxSplit"><h2>投放平台</h2><button class="mxLink" id="mxAll">全选</button></div>
       <div class="mxNetworks">${channels.map(([channel, name, format], n) => `<label><input checked type="checkbox" data-net="${channel}">${badge(n)}<span>${name}<small>${format}</small></span></label>`).join('')}</div>
       <div class="mxPair"><label>内容角度<select id="mxTopic"><option>概念入门</option><option selected>解题步骤</option><option>常见误区</option></select></label>
       <label>笔记版式<select id="mxTheme">${Social.themes.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label></div>
       <button class="btn" id="mxNext"></button><p class="hubFine">仅使用示范素材，图文按模板排版，短片无声。未读取学员信息。</p>
       </section>
       <section class="mxPanel mxResult"><div class="mxSplit"><h2>内容预览</h2><select aria-label="预览课次" id="mxLesson"></select></div>
       <div id="mxChips"></div><div id="mxPreview"></div></section>
     </div>
     <section id="mxAccounts" hidden><div class="mxGrid"><div class="mxPanel"><h2>选择演示账号</h2><p class="hubFine">可调整别名。每个平台支持两个示范账号，请勿填写登录凭据。</p><div id="mxUsers"></div></div>
     <div class="mxPanel"><div class="mxSplit"><h2>分发清单</h2><button id="mxBack">修改素材</button></div>
     <p id="mxCount"></p><div id="mxTable"></div>
     <label class="mxApprove"><input type="checkbox" id="mxApprove">我已核对示范内容、素材使用范围和试听路径</label>
     <div class="tools"><button class="btn" id="mxBuild">批量制作并生成分发包</button><button id="mxCancel" hidden>停止制作</button><a class="btn" id="mxSave" hidden>下载分发包 ZIP</a><button id="mxWatch" hidden>查看成片</button><button id="mxSend" hidden>模拟群发</button></div>
     <p id="mxStatus" role="status"></p><p class="hubFine">压缩包包含实际图片、短视频、逐账号文案及渠道链接。模拟群发只写入本机记录，未对外发布。</p></div></div></section>
     <section id="mxHistory" class="mxPanel" hidden></section>
   </div>`;
    const all = (sel) => [...app.querySelectorAll(sel)];
    const checked = (attr) => all('[' + attr + ']:checked').map((el) => el.getAttribute(attr));
    const controls = all('.mxConfig input,.mxConfig select');
    const action = $('mxNext'),
      result = $('mxPreview'),
      status = $('mxStatus'),
      save = $('mxSave');
    const selectedJob = () => jobs[selected];
    function invalidate() {
      if (url) URL.revokeObjectURL(url);
      url = '';
      batch = 'XW-' + Date.now().toString(36).toUpperCase();
      $('mxWatch').hidden = true;
      save.removeAttribute('href');
      save.hidden = $('mxSend').hidden = true;
      files = [];
      status.textContent = '';
      $('mxBuild').hidden = false;
      $('mxApprove').checked = false;
    }
    function populate() {
      invalidate();
      const ids = checked('data-lesson').map(Number);
      const chapter = $('mxTopic').selectedIndex;
      const library = courses.map((c, i) => ({
        ...c,
        story: Social.plan(i, chapter, c, Mentor, Recap.exercises),
        units: Mentor.units[i],
      }));
      const prior = jobs;
      jobs = plan(ids, checked('data-net'), $('mxTheme').value, chapter, library);
      for (const j of jobs) {
        const old = prior.find((r) => r.key === j.key && r.summary === j.summary);
        if (old) {
          j.title = old.title;
          j.caption = old.caption;
        }
      }
      const cur = prior[selected];
      selected = Math.max(
        0,
        jobs.findIndex((j) => j.key === cur?.key),
      );
      $('mxLesson').innerHTML = ids
        .map((i) => `<option value="${i}">${courses[i].title}</option>`)
        .join('');
      $('mxLesson').hidden = ids.length < 2;
      action.textContent = jobs.length
        ? '生成 ' + jobs.length + ' 份草稿，选择账号 →'
        : '请选择课程和平台';
      action.disabled = !jobs.length;
      review();
    }
    function review() {
      preview?.abort();
      const j = selectedJob();
      $('mxChips').innerHTML = '';
      if (!j) {
        result.innerHTML = '<p class="mxEmpty">勾选课程和投放平台，即可在这里查看对应素材。</p>';
        return;
      }
      $('mxLesson').value = j.i;
      $('mxChips').innerHTML = jobs
        .map((r, n) =>
          r.i === j.i
            ? `<button data-job="${n}" aria-pressed="${n === selected}">${badge(r.idx)}${r.label}</button>`
            : '',
        )
        .join('');
      all('[data-job]').forEach(
        (b) =>
          (b.onclick = () => {
            selected = +b.dataset.job;
            review();
          }),
      );
      result.innerHTML = `<div class="mxCanvas"><div id="mxArt">正在提取课件…</div><div id="mxPaging"></div></div>
     <div class="mxCopy"><span>${j.format}　/　${j.film ? (j.channel === 'dy' ? '9:16' : '16:9') + ' · 13 秒' : j.pages + ' 张图'}</span>
     <label>标题<input id="mxTitle" maxlength="28" value="${esc(j.title)}"></label>
     <label>${j.channel === 'zh' ? '回答正文' : '发布文案'}<textarea id="mxText" maxlength="1200" rows="8">${esc(j.caption)}</textarea></label>
     <a class="campLink" href="#experience/scene/replay/${j.i}" target="_blank" rel="noopener">预览试听入口 ↗</a></div>`;
      page = 0;
      $('mxTitle').oninput = (e) => {
        j.title = e.target.value;
        invalidate();
      };
      $('mxTitle').onchange = () => renderMedia(j);
      $('mxText').oninput = (e) => {
        j.caption = e.target.value;
        invalidate();
      };
      renderMedia(j);
    }
    async function renderMedia(j) {
      preview?.abort();
      const ctl = (preview = new AbortController()),
        signal = ctl.signal;
      const art = $('mxArt'),
        paging = $('mxPaging');
      paging.innerHTML = '';
      try {
        const v = await Material.load(j.i, signal);
        if (signal.aborted) return;
        if (j.film) {
          const c = Material.screen(j);
          Material.frame(v, j, c, 0);
          art.replaceChildren(c);
          paging.innerHTML = '<button>播放短片预览</button>';
          const b = paging.firstChild;
          b.onclick = () => {
            b.disabled = true;
            b.textContent = '播放中…';
            Material.play(v, j, c, signal, () => {
              b.disabled = false;
              b.textContent = '重新播放';
            });
          };
        } else {
          const flip = () => {
            try {
              art.replaceChildren(Material.graphic(j, v, page));
              paging.innerHTML =
                j.pages === 1
                  ? '问答配图'
                  : `<button aria-label="上一张" ${!page ? 'disabled' : ''}>‹</button><span>${page + 1} / ${j.pages}</span><button aria-label="下一张" ${page === j.pages - 1 ? 'disabled' : ''}>›</button>`;
              if (j.pages > 1) {
                paging.firstChild.onclick = () => {
                  page--;
                  flip();
                };
                paging.lastChild.onclick = () => {
                  page++;
                  flip();
                };
              }
            } catch {
              art.textContent = '文字较长，请缩短标题或更换模板。';
            }
          };
          flip();
        }
      } catch (e) {
        if (!signal.aborted) art.textContent = e.message;
      }
    }
    function list(items, historyMode = false) {
      if (!items.length) return '<p class="mxEmpty">暂无分发任务。</p>';
      return `<div class="mxScroll"><table><thead><tr><th>投放账号</th><th>内容标题</th><th>${historyMode ? '演练批次' : '试听入口'}</th></tr></thead><tbody>${items.map((r, n) => `<tr><td>${badge(channels.findIndex((k) => k[0] === r.channel))} ${esc(r.label)}<small>${esc(r.account)}</small></td><td>${esc(r.title)}</td><td>${historyMode ? `<small>${esc(r.batch)}</small><strong>${signal(source(new URL(r.link).search, r.course)) || '—'}</strong> <button class="mxLink" data-copy="${n}">复制文案</button>` : `<a class="campLink" href="${esc(previewLink(r))}" target="_blank" rel="noopener">试听 ↗</a>`}</td></tr>`).join('')}</tbody></table></div>`;
    }
    const issue = () => validate(jobs, accounts);
    function update() {
      rows = dispatch(jobs, accounts, batch);
      const count = new Set(rows.map((r) => r.channel + '-' + r.slot)).size;
      $('mxCount').textContent =
        jobs.length + ' 份素材　·　' + count + ' 个账号　·　' + rows.length + ' 条分发任务';
      $('mxTable').innerHTML = list(rows);
      $('mxBuild').disabled = !!issue() || !$('mxApprove').checked;
      status.textContent = issue();
    }
    function users() {
      $('mxUsers').innerHTML = channels
        .map(([channel, label], idx) =>
          jobs.some((j) => j.channel === channel)
            ? `<div><b>${badge(idx)}${label}</b>${accounts.map((a, n) => (a.channel === channel ? `<label><input data-use="${n}" type="checkbox" aria-label="${label}账号 ${a.slot + 1}" ${a.enabled ? 'checked' : ''}><input aria-label="${label}账号别名 ${a.slot + 1}" maxlength="20" data-alias="${n}" value="${esc(a.name)}"></label>` : '')).join('')}</div>`
            : '',
        )
        .join('');
      all('[data-use],[data-alias]').forEach(
        (el) =>
          (el.oninput = () => {
            if (el.type === 'checkbox') accounts[+el.dataset.use].enabled = el.checked;
            else accounts[+el.dataset.alias].name = el.value;
            invalidate();
            update();
          }),
      );
      update();
    }
    function show(n) {
      if (busy) return;
      if (n === 1 && (!jobs.length || jobs.some((j) => !j.title.trim() || !j.caption.trim()))) {
        note('请先选好素材并补全各平台的标题和正文。');
        return;
      }
      preview?.abort();
      step = n;
      ['mxCreate', 'mxAccounts', 'mxHistory'].forEach((id, i) => ($(id).hidden = i !== step));
      all('[data-step]').forEach((b) =>
        b.setAttribute('aria-pressed', String(+b.dataset.step === step)),
      );
      if (n === 0) review();
      else if (n === 1) users();
      else {
        const currentBatch = history.filter((r) => r.batch === batch);
        $('mxHistory').innerHTML =
          `<div class="mxSplit"><h2>分发记录</h2>${url && currentBatch.length ? `<a class="campLink" href="${url}" download="${esc(batch)}.zip">下载本批 ZIP</a>` : ''}<button id="mxCSV" ${history.length ? '' : 'disabled'}>导出清单 CSV</button></div>
       <p class="hubFine">本标签页已演练 ${history.length} 条任务，外部发布 0 条。试听状态按本浏览器内的渠道链接记录，不代表线上流量。</p>${history.length ? list(history, true) : '<p class="mxEmpty">先批量制作素材，再选择模拟群发。这里会按账号展示分发记录。</p>'}`;
        $('mxCSV').onclick = () => download('distribution.csv', manifest(history));
        all('[data-copy]').forEach(
          (b) => (b.onclick = () => Experience.copy(fileText(history[+b.dataset.copy]))),
        );
      }
      window.scrollTo(0, 0);
    }
    function lock(flag) {
      busy = flag;
      all('#mxUsers input,#mxBack,[data-step],#mxApprove').forEach((el) => (el.disabled = flag));
      $('mxCancel').hidden = !flag;
      $('mxBuild').disabled = flag || !$('mxApprove').checked || !!issue();
    }
    $('mxApprove').onchange = () => {
      if (!$('mxApprove').checked) invalidate();
      update();
    };
    $('mxBuild').onclick = async () => {
      if (busy || issue() || !$('mxApprove').checked) return;
      const ctl = (build = new AbortController());
      lock(true);
      rows = dispatch(jobs, accounts, batch);
      try {
        files = await Material.produce(jobs, ctl.signal, (t) => {
          if (active) status.textContent = t;
        });
        if (!active || ctl.signal.aborted) return;
        const contents = [
          ...files,
          ...rows.map((r) => ({
            file: r.path + '/account-' + (r.slot + 1) + '.txt',
            data: fileText(r),
          })),
          {
            file: 'distribution.csv',
            data: manifest(rows.map((r) => ({ ...r, state: '待人工发布' }))),
          },
        ];
        const zip = lessonZip(contents);
        url = URL.createObjectURL(zip);
        save.href = url;
        save.download = batch + '.zip';
        save.hidden = $('mxSend').hidden = false;
        $('mxWatch').hidden = !jobs.some((j) => j.film);
        $('mxBuild').hidden = true;
        status.textContent =
          '已制作 ' + files.length + ' 个媒体文件和 ' + rows.length + ' 份账号文案，尚未发布。';
      } catch (e) {
        if (active)
          status.textContent = ctl.signal.aborted
            ? '已停止，可重新制作。'
            : e.message === 'TEXT_TOO_LONG'
              ? '标题过长，请缩短后重试。'
              : e.message || '制作失败，请重试。';
      } finally {
        if (active) lock(false);
      }
    };
    $('mxWatch').onclick = () => {
      const clips = files.filter((f) => /\.(mp4|webm)$/.test(f.file));
      if (!clips.length) return;
      dialog(
        '成片预览',
        `<select id="mxFilmSelect" aria-label="选择成片">${clips
          .map((f, n) => {
            const j = jobs.find((job) => f.file.startsWith(job.path + '/'));
            return `<option value="${n}">${esc(j.label)} · ${esc(j.topic)}</option>`;
          })
          .join('')}</select><video id="mxFilm" controls playsinline muted></video>`,
      );
      const v = $('mxFilm'),
        choice = $('mxFilmSelect');
      let object;
      const clear = () => {
        v.pause();
        v.removeAttribute('src');
        v.load();
        if (object) URL.revokeObjectURL(object);
      };
      choice.onchange = () => {
        clear();
        const clip = clips[choice.selectedIndex];
        object = URL.createObjectURL(
          new Blob([clip.data], { type: clip.file.endsWith('.mp4') ? 'video/mp4' : 'video/webm' }),
        );
        v.src = object;
      };
      choice.onchange();
      $('modal').addEventListener('close', clear, { once: true });
    };
    const refreshHistory = () => {
      if (active && step === 2) show(2);
    };
    window.addEventListener('storage', refreshHistory);
    $('mxCancel').onclick = () => build?.abort();
    $('mxSend').onclick = () => {
      if (
        !url ||
        busy ||
        !$('mxApprove').checked ||
        issue() ||
        history.some((r) => r.batch === batch)
      )
        return;
      history = [...rows, ...history];
      try {
        sessionStorage.setItem(key, JSON.stringify(history));
      } catch {
        note('存储不可用，记录仅保留到离开此页。');
      }
      $('mxSend').hidden = true;
      show(2);
    };
    controls.forEach((el) => (el.onchange = populate));
    $('mxAll').onclick = () => {
      all('[data-net]').forEach((x) => (x.checked = true));
      populate();
    };
    $('mxLesson').onchange = (e) => {
      const channel = selectedJob().channel;
      selected = jobs.findIndex((j) => j.i === +e.target.value && j.channel === channel);
      review();
    };
    all('[data-step]').forEach((b) => (b.onclick = () => show(+b.dataset.step)));
    action.onclick = () => show(1);
    $('mxBack').onclick = () => show(0);
    all('[data-step]')[0].setAttribute('aria-pressed', 'true');
    populate();
    return () => {
      active = false;
      window.removeEventListener('storage', refreshHistory);
      preview?.abort();
      build?.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }
  return { mount, plan, dispatch, validate, channels, source, signal };
})();
if (typeof module !== 'undefined') module.exports = Matrix;
