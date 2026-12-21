// Role workspaces read from the same schedule, attendance and course records.
const Campus = (() => {
  const F = SchoolFlow;
  const roles = [
    ['platform', '平台端', '校长 · 教务', '查看机构业务框架，了解教学和招生。'],
    ['teacher', '教师端', '讲师 · 助教', '上课互动，审阅课堂笔记，批改与复练。'],
    ['student', '学生端', '在读学员', '进入课堂，回看难点，交作业看反馈。'],
  ];
  const arrow = ' <span aria-hidden="true">→</span>';
  const icon = (d) =>
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const icons = [
    'M3 21h18M6 21V4h12v17M10 21v-5h4v5M9 8h1m4 0h1M9 12h1m4 0h1',
    'M3 4h18v13H3zM12 17v4m-4 0h8M7 13l4-4 3 3 3-4',
    'M2 9l10-5 10 5-10 5L2 9m4 2v6q6 5 12 0v-6M22 9v7',
  ].map(icon);
  const clock = icon('M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2');
  const date = (v) => F.beijing(v.at).slice(5).replace('-', ' 月 ').replace('T', ' 日 ');
  const time = (v) =>
    date(v) +
    ' – ' +
    (F.day(v.at) !== F.day(v.at + v.minutes * 60000) ? '次日 ' : '') +
    F.beijing(v.at + v.minutes * 60000).slice(-5);
  function shell(page) {
    return `<div class="campBar"><a class="campBrand" href="#education"><img src="mark.svg" width="32" height="32" alt="">向唯课堂</a>
 <nav aria-label="演示导航">${[
   ['education', '三端总览'],
   ['experience', '体验课堂'],
   ['geo', 'GEO 招生'],
   ['architecture', '系统架构'],
   ['platform', '平台框架'],
 ]
   .map(
     ([id, label]) => `<a href="#${id}" ${page === id ? 'aria-current="page"' : ''}>${label}</a>`,
   )
   .join('')}</nav><a href="#projects">返回案例中心　↗</a></div>`;
  }
  function preview(n, v) {
    const image = [
      `<rect x="55" y="13" width="190" height="123" rx="9" fill="white" stroke="#c5d7fa"/>
 <path d="M55 42h190M55 70h190M55 98h190M96 42v94M143 42v94M190 42v94" stroke="#e2eafb"/>
 <g fill="#5e75a2" font-size="9"><text x="69" y="31">课程表</text><text x="66" y="60">一</text><text x="66" y="87">二</text><text x="66" y="115">三</text></g>
 <circle cx="231" cy="28" r="3" fill="#386eed"/><rect x="100" y="47" width="86" height="17" rx="4" fill="#c6dbff"/>
 <rect x="195" y="104" width="42" height="17" rx="4" fill="#d9e6fd"/>
 <rect x="126" y="71" width="136" height="26" rx="5" fill="#3767db"/><text x="138" y="88" font-size="11" fill="white">${F.beijing(v.at).slice(-5)}　小学数学</text>`,
      `<rect x="45" y="16" width="208" height="113" rx="9" fill="#174a52"/>
 <rect x="54" y="25" width="190" height="94" rx="4" stroke="#619a9c" fill="#195760"/>
 <g stroke="#cefff2" fill="none"><path d="M103 56h88v49h-88z" stroke-width="1.8"/><path d="M103 56l88 49M103 105l88-49" stroke-dasharray="3 4" opacity=".55"/></g>
 <g font-size="11" fill="white"><text x="137" y="49">6 米</text><text x="76" y="83">4 米</text></g>
 <path d="M103 105h88V56" stroke="#ffdd96" stroke-width="2" fill="none"/><path d="M181 96v9m0-9h10" stroke="#ffdd96" fill="none"/>
 <path d="M93 128h111" stroke="#639295" stroke-width="5" stroke-linecap="round"/>
 <rect x="211" y="89" width="56" height="26" rx="6" fill="white" stroke="#c3ece3"/><circle cx="222" cy="102" r="3" fill="#f46254"/><text x="230" y="106" font-size="10" fill="#235756">直播</text>`,
      `<g transform="rotate(-7 155 81)"><rect x="70" y="20" width="146" height="110" rx="7" fill="#cfcbfa" stroke="#bcb3f2"/></g>
 <rect x="84" y="13" width="147" height="119" rx="8" fill="#fff" stroke="#d3cdfa"/>
 <path d="M102 51h111M102 99h108M102 112h64" stroke="#e3dffd" stroke-width="3" stroke-linecap="round"/>
 <text x="101" y="38" font-size="12" fill="#5744b8" font-weight="600">课堂笔记</text>
 <rect x="101" y="62" width="42" height="25" rx="3" fill="#efe9ff" stroke="#8e7de7" stroke-width="1.5"/>
 <path d="M154 68h49m-49 13h30" stroke="#b9b0f6" stroke-width="4" stroke-linecap="round"/>
 <circle cx="224" cy="107" r="19" fill="#7661d9"/><path d="M216 107l6 6 10-12" stroke="white" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    ];
    return `<div class="roleArt"><svg viewBox="0 0 300 148" aria-hidden="true">${image[n]}</svg></div>`;
  }
  function home() {
    const v = F.read(0);
    app.innerHTML =
      shell('education') +
      `<div class="campWrap">
 <section class="homeTitle"><div><h1>在线教学系统</h1><p>体验不同班型的直播教学，课后制作多平台招生内容。</p>
 <div class="tools"><a href="#experience" class="campAction">${icon('M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M10 8l6 4-6 4z')} 立即体验课堂</a><a class="homeTour" href="https://isbenny.github.io/xiangwei-showcase/film/" target="_blank" rel="noopener">短视频工坊 ↗</a><a class="homeTour" href="#tour">花圃互动示范课　→</a></div></div>
 <svg class="homeBlueprint" viewBox="0 0 540 228" fill="none" aria-hidden="true"><defs><pattern id="bpGrid" width="31" height="31" patternUnits="userSpaceOnUse"><path d="M31 0H0V31" stroke="#5393ed" opacity=".4"/></pattern><linearGradient id="bpLight" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#6fe4fd" stop-opacity=".45"/><stop offset="1" stop-color="#245cf0" stop-opacity=".15"/></linearGradient></defs><rect width="540" height="228" fill="url(#bpGrid)"/>
 <g stroke="#74aaff" stroke-width="1"><circle cx="282" cy="108" r="141" stroke-dasharray="4 6"/><circle cx="282" cy="108" r="103" opacity=".52"/><path d="M62 151h437M282 0v228M58 202 506 14" opacity=".72"/></g>
 <path d="M151 151 335 39 395 151Z" fill="url(#bpLight)" stroke="#d3f0ff" stroke-width="1.8"/><path d="M335 39v112M151 151h244" stroke="#ffe29a" stroke-dasharray="4 4"/><path d="M322 151v-13h13M210 151a59 59 0 0 0-9-31" stroke="#ffe29a" stroke-width="2"/>
 <g fill="#d2eaff" font-family="Georgia,serif" font-size="18" font-style="italic"><text x="133" y="144">A</text><text x="343" y="35">B</text><text x="404" y="147">C</text><text x="218" y="140" fill="#ffe29a">α</text><text x="262" y="182">b</text><text x="344" y="110">h</text></g>
 <g fill="#fff"><circle cx="151" cy="151" r="4"/><circle cx="335" cy="39" r="4"/><circle cx="395" cy="151" r="4"/></g></svg></section>
 <div class="roleGrid">${roles.map(([url, name, who, text], n) => `<a class="roleCard tone${n}" href="#${url}">${preview(n, v)}<div class="roleText"><div><h2>${icons[n]}${name}</h2><small>${who}</small></div><p>${text}</p><strong>进入${name}${arrow}</strong></div></a>`).join('')}</div>
 <section class="pathLine"><div class="campRow"><h2>课堂演示路线</h2><a href="#architecture">查看系统架构 ${arrow}</a></div>
 <ol>${[
   ['平台排课', 'platform/0'],
   ['教师开课', 'teacher'],
   ['学生上课', 'student'],
   ['作业批改', 'review'],
   ['课后跟进', 'platform/0/follow'],
   ['招生分发', 'geo'],
 ]
   .map(([t, k], n) => `<li><a href="#${k}"><i>0${n + 1}</i>${t}</a></li>`)
   .join('')}</ol></section>
 <div class="campEnd"><span>湖南向唯科技有限公司</span><span>使用示例班级，三端记录保存在当前浏览器。</span></div></div>`;
  }
  const layers = [
    [
      '使用入口',
      ['平台端', '教师端', '学生端'],
      ['业务框架与多平台招生', '备课与授课', '签到与学习'],
      ['校长与教务权限', '教师与助教权限', '学员身份与课权'],
    ],
    [
      '教学业务',
      ['课表与名册', '直播课堂', '课后服务'],
      ['演示课表与会员', '课件、批注与答题', '笔记、作业与复练'],
      ['机构、班级与排课服务', '入课凭证与房间管理', '录播授权与任务服务'],
    ],
    [
      '服务支撑',
      ['消息协作', '音视频', 'AI 辅助'],
      ['同浏览器窗口同步', '样片实测与云教室体验', '讲义检索与可选本机千问'],
      ['事件回调、队列与重试', '互动直播、云录制与转码', '授权转写、模型与教师审核'],
    ],
    [
      '招生运营',
      ['内容制作', '账号分发', '渠道试听'],
      ['四平台图文与短片', '按账号导出与模拟群发', '本浏览器试听与意向'],
      ['授权课件、转写与人工审核', '平台授权、发布队列与回执', '渠道归因与招生 CRM'],
    ],
    [
      '数据管理',
      ['身份与记录', '内容存储', '运营核查'],
      ['浏览器本地记录', '本地录制库', '签到与批改导出'],
      ['机构隔离与服务端鉴权', '私有存储与限时访问', '审计、备份与监控'],
    ],
  ];
  function architecture() {
    app.innerHTML =
      shell('architecture') +
      `<div class="campWrap arch">
 <div class="campTitle"><div><h1>系统架构</h1><p>以一节直播课为例，查看三端共用的业务服务和数据。</p></div><button id="archPrint">打印架构图</button></div>
 <div class="archTabs"><button aria-pressed="true" data-layer="0">当前演示</button><button aria-pressed="false" data-layer="1">正式接入方案</button></div>
 <section class="archBoard" aria-live="polite" id="archMap"></section>
 <div class="campEnd"><span>湖南向唯科技有限公司</span><a href="#platform">查看平台框架 ${arrow}</a></div></div>`;
    const paint = (n) => {
      app
        .querySelectorAll('[data-layer]')
        .forEach((b) => b.setAttribute('aria-pressed', +b.dataset.layer === n));
      $('archMap').innerHTML =
        `<div class="archLegend"><b>${n ? '正式接入方案 · 待确认' : '当前演示 · 本地数据'}</b><span>${n ? '以下为拟建能力，需选型、联调与验收。' : '云教室由第三方独立运行，课堂数据不回传。角色切换仅演示分工。'}</span></div>
  ${layers.map(([label, names, a, b], j) => `<div class="archBand"><h2>${label}</h2><div>${names.map((name, k) => `<div class="tone${k}">${j === 0 ? `<a href="#${roles[k][0]}">${icons[k]}${name} ↗</a>` : `<b>${name}</b>`}<small>${(n ? b : a)[k]}</small></div>`).join('')}</div></div>`).join('')}
  <div class="archTrace"><b>${n ? '建议先验证' : '数据怎么回到教务'}</b><p>${n ? '先用机构账号核对入课权限，再用两台设备测试互动、断线重连、录制回调和回放。教师确认讲义后，再向指定班级发放。' : '教师开课后，学生签到写入当节名单。课后教务给未到学员安排补课，学生观看进度回到平台。学生作业经教师批改后，可在学生端查看评语。'}</p></div>`;
    };
    app
      .querySelectorAll('[data-layer]')
      .forEach((b) => (b.onclick = () => paint(+b.dataset.layer)));
    $('archPrint').onclick = () => window.print();
    paint(0);
  }

  function schedule(i, v) {
    const initial = v.at > Date.now() ? v.at : Date.now() + 3600000;
    dialog(
      v.phase === 'end' ? '安排下一节课' : '发布课表',
      `<form id="planForm" class="planForm"><div><b>${courses[i].topic}</b><p>${Academy.titles[i]} · ${i ? '仅会员可听课' : '全体学员可听课'}</p></div>
 <label>授课老师<input name="teacher" maxlength="18" required value="${esc(v.teacher)}"></label>
 <label>上课时间（北京时间）<input type="datetime-local" name="at" required value="${F.beijing(initial)}"></label>
 <label>计划课时<select name="minutes">${[30, 45, 60, 90].map((x) => `<option value="${x}" ${x === v.minutes ? 'selected' : ''}>${x} 分钟</option>`).join('')}</select></label>
 <small>使用虚构昵称。发布后教师与学生的课表会同步更新，不对外通知。</small>
 <p role="alert" id="planError"></p><button class="btn">确认发布课表</button></form>`,
    );
    $('planForm').onsubmit = (e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget),
        at = Date.parse(form.get('at') + ':00+08:00');
      const error = F.plan(
        i,
        { teacher: form.get('teacher').trim(), at, minutes: Number(form.get('minutes')) },
        v.revision,
      );
      if (error) {
        $('planError').textContent = error;
        return;
      }
      $('modal').close();
      renderRoute();
      note('课表已发布，可切换到教师端或学生端查看。');
    };
  }
  const tag = (text, good = false) => `<span class="campTag ${good ? 'good' : ''}">${text}</span>`;
  const courseTabs = (route, i) =>
    `<div class="campSwitch" aria-label="切换课程">${[0, 2, 1].map((k) => `<a href="#${route}/${k}" ${i === k ? 'aria-current="page"' : ''}>${courses[k].title}</a>`).join('')}</div>`;
  const lessonInfo = (
    v,
    i,
  ) => `<div class="classInfo"><div>${tag(Academy.titles[i])} ${tag(F.state(v), F.online(v))}</div><h2>${esc(v.room?.title || courses[i].topic)}</h2>
 <p>${clock}${time(v)}　·　${esc(v.teacher)}${v.room ? '　·　' + Experience.split(v.room.id) : ''}</p></div>`;
  function report(i, v, db) {
    const m = F.metrics(v, db.people, i, db.work),
      end = v.phase === 'end';
    const rows = m.rows.map(({ p, arrived, makeup, work, eligible }) => {
      const situation = arrived
        ? '已签到'
        : end
          ? '未到课'
          : v.phase === 'live'
            ? '未签到'
            : '待上课';
      const action = !eligible
        ? '<a href="#people">查看会员</a>'
        : end && !arrived && !makeup
          ? `<button data-send="${p}">安排补课</button>`
          : makeup && !makeup.done
            ? `<button data-student="${p}">查看补课任务</button>`
            : work === '待批改'
              ? `<a href="#review">教师批改 ↗</a>`
              : `<button data-student="${p}">查看学生端</button>`;
      return `<tr><td>${esc(db.people[p].name)}</td><td data-name="直播">${tag(situation, arrived)}</td><td data-name="补课">${makeup ? (makeup.done ? '已完成' : `待补课 · ${makeup.percent || 0}%`) : '—'}</td><td data-name="作业">${work}</td><td>${action}</td></tr>`;
    });
    return `<div class="campStats">${[
      ['应到学生', m.rows.length, '按听课权限统计'],
      [
        '直播签到',
        v.phase === 'ready' ? '—' : m.arrived,
        end ? '未到课 ' + (m.rows.length - m.arrived) + ' 人' : '按本节签到统计',
      ],
      ['补课完成', m.recovered + ' / ' + (m.waiting + m.recovered), '已完成 / 已安排'],
      ['已交作业', m.submitted, '本课程待批 ' + m.pending + ' 份'],
    ]
      .map(
        ([l, n, why]) => `<div><span>${l}</span><strong>${n}</strong><small>${why}</small></div>`,
      )
      .join('')}</div>
 <section class="campBlock" id="roster"><div class="campRow"><h2>到课与跟进</h2><button id="reportCSV">导出明细 ↓</button></div>
 <div class="tableScroll"><table><thead><tr><th>学生</th><th>直播出勤</th><th>本节补课</th><th>课程作业</th><th>跟进</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>
 ${rows.length ? '' : '<p>当前没有可听课的会员。<a href="#people">管理演示会员 →</a></p>'}
 <p>${end ? '补课按指定示范微课的实际观看区间计算，覆盖 95% 计为完成。直播出勤单独保留。' : '教师开课后固定当节名单。结课后可给未到学生安排补课。'} 作业按课程统计。</p>${end ? `<div class="trialBridge"><span>制作招生内容只使用示范课件，不读取学生名单和课堂消息。</span><a href="#geo/${i}">制作招生素材 ${arrow}</a></div>` : ''}</section>
 ${
   v.history.length
     ? `<details class="campHistory"><summary>历史课次 · ${v.history.length} 节</summary>${v.history
         .map((h) => {
           const metrics = F.metrics(h, db.people, i);
           return `<p>${time(h)} · ${esc(h.teacher)}　${h.phase === 'end' ? '已结课' : '中断'}　签到 ${metrics.arrived}/${metrics.rows.length}　补课完成 ${metrics.recovered}/${metrics.recovered + metrics.waiting}</p>`;
         })
         .join('')}</details>`
     : ''
 }`;
  }
  function platform(i, v, db, activate) {
    app.innerHTML += `<div class="campDesk">
 <div class="campTitle"><div><h1>排课与出勤演示</h1><p>演示班级　/　北京时间</p></div>
 <div class="tools"><a class="campLink" href="#geo">GEO 招生</a><a class="campLink" href="#people">管理学员与会员 ${arrow}</a></div></div>${courseTabs('platform', i)}
 <section class="classLine tone0">${lessonInfo(v, i)}<div class="tools">
 <button id="editPlan" ${F.online(v) ? 'disabled' : ''}>${v.phase === 'end' ? '再排一节' : v.revision ? '调整排课' : '发布课表'}</button><a class="campAction" href="#teacher/${i}">查看教师端 ${arrow}</a></div></section>
 ${report(i, v, db)}</div>`;
    $('editPlan').onclick = () => schedule(i, v);
    app.querySelectorAll('[data-send]').forEach(
      (b) =>
        (b.onclick = () => {
          const p = +b.dataset.send;
          if (!F.assign(i, p, Academy.roster(), v.revision)) {
            renderRoute();
            note('本节或学员权限有变化，请核对最新名单。');
            return;
          }
          const offset = window.scrollY;
          renderRoute();
          window.scrollTo(0, offset);
          note('已为' + db.people[p].name + '安排补课，请在学生端查看。');
        }),
    );
    app.querySelectorAll('[data-student]').forEach(
      (b) =>
        (b.onclick = () => {
          activate(+b.dataset.student);
          location.hash = 'student/' + i;
        }),
    );
    $('reportCSV').onclick = () => {
      const header = [
        '主题',
        '预计开课（北京时间）',
        '老师',
        '学员',
        '当节出勤',
        '当节补课',
        '课程作业',
      ];
      const rows = F.metrics(v, db.people, i, db.work).rows.map((r) => [
        courses[i].topic,
        F.beijing(v.at).replace('T', ' '),
        v.teacher,
        db.people[r.p].name,
        r.arrived
          ? '已签到'
          : v.phase === 'end'
            ? '未到课'
            : v.phase === 'live'
              ? '未签到'
              : '待上课',
        r.makeup ? (r.makeup.done ? '已完成' : '待补课') : '未安排',
        r.work,
      ]);
      download('xiangwei-attendance.csv', XW.csv([header, ...rows]));
    };
    if (location.hash.endsWith('/follow')) $('roster').scrollIntoView({ block: 'nearest' });
  }
  const row = (name, desc, url, label) =>
    `<a class="campTask" href="#${url}"><span><b>${name}</b><small>${desc}</small></span><strong>${label} ${arrow}</strong></a>`;
  function teacher(i, v, db) {
    const ids = F.members(db.people, i);
    const wrong = ids.filter(
      (p) => Study.progress(Journey.read(p, i).events, db.work[p + '-' + i]).code === 'wrong',
    ).length;
    const pending = db.people.filter((_, p) => db.work[p + '-' + i]?.status === '待批改').length;
    const brief = Recap.read(i),
      published = brief.published && brief.published.at === brief.draft?.at;
    const active = F.online(v);
    app.innerHTML += `<div class="campDesk">
 <div class="campTitle"><div><h1>授课工作台</h1><p>课程表　/　北京时间</p></div><div class="tools"><a class="campLink" href="#platform/${i}">查看平台排课</a><a class="campAction" href="#experience/create/${i}">＋ 创建课堂</a></div></div>
 ${courseTabs('teacher', i)}
 <section class="classLine tone1">${lessonInfo(v, i)}<div class="tools">${active ? '请回到正在授课的教师窗口' : `<a class="campAction" href="#live/${i}">${v.phase === 'end' ? '再开一节演示课' : v.phase === 'live' ? '重新开课' : '进入直播教室'} ${arrow}</a>`}</div></section>
 <div class="campColumns"><section class="campBlock"><h2>教学任务</h2>
 ${row('课堂笔记', published ? '本次讲义已发放' : brief.draft ? '有课堂摘要待审核' : '可导入课堂字幕或整理示范讲义', 'notes/' + i + '/teacher', '审阅与发放')}
 ${row('学生作业', pending ? '本课程有 ' + pending + ' 份待批改' : '本课程暂无待批作业', 'review/' + i, '批改作业')}
 ${row('错题跟进', wrong ? wrong + ' 人最近一次作答有误' : '根据学生最近的作答安排复练', 'care/' + i, '查看学情')}
 </section><section class="campBlock"><h2>课堂内容</h2>
 ${row('课程短片', '选取回放片段，制作竖屏短片', 'clips/' + i, '剪辑')}
 ${row('课程图文', '用示范讲义生成六页图文', 'clips/' + i + '/xhs', '排版')}
 ${row('学生视角', '核对本课笔记与作业入口', 'student/' + i, '预览')}
 </section></div></div>`;
  }
  function student(i, v, db, select, gate) {
    const p = db.active,
      person = db.people[p],
      ok = F.access(person, i),
      w = db.work[p + '-' + i];
    const m = F.task(i, p),
      pending = Study.pendingPlan(Journey.read(p, i).events);
    const online = F.online(v),
      dual =
        'BroadcastChannel' in window &&
        location.protocol !== 'file:' &&
        (!window.offlineClips || window.localNotebook),
      canJoin = online && dual && v.person === p;
    const recap = Recap.read(i);
    const ready = recap.published && recap.published.at === recap.draft?.at;
    const action = canJoin
      ? ['student/' + v.token, '进入直播']
      : m
        ? ['learn/' + i, '去补课']
        : w?.status === '已退回'
          ? ['learn/' + i, '修改作业']
          : pending
            ? ['notes/' + i, '去复练']
            : ['learn/' + i, '回看与作业'];
    const tasks = [0, 2, 1].filter(
      (k) =>
        F.access(person, k) &&
        k !== i &&
        (F.task(k, p) ||
          db.work[p + '-' + k]?.status === '已退回' ||
          Study.pendingPlan(Journey.read(p, k).events)),
    );
    app.innerHTML += `<div class="campDesk"><div class="campTitle"><div><h1>我的课堂</h1><p>个人课表　/　北京时间</p></div>${select()}</div>
 ${courseTabs('student', i)}
 <section class="classLine tone2">${lessonInfo(v, i)}
 ${ok ? `<a class="campAction" href="#${action[0]}">${action[1]} ${arrow}</a>` : tag('当前账号未开通')}</section>
 ${
   ok
     ? `${online && !dual ? '<p class="campInfo">当前环境请回到教师直播窗口，使用「切换学员视角」。</p>' : online && !canJoin ? '<p class="campInfo">本次演示席位属于另一位学生，可在学生账号中切换。</p>' : ''}
 ${m ? `<p class="campInfo">老师安排了补课 · 已看 ${m.percent || 0}%。请完整观看 21 秒示范微课。<a href="#learn/${i}">打开补课 →</a></p>` : ''}
 <section class="campBlock"><h2>我的学习任务</h2>
 ${pending ? row('老师布置的复练', esc(pending.value), 'notes/' + i, '开始练习') : ''}
 ${row('课堂笔记', ready ? '老师已发放课堂讲义' : '查看知识点、课堂摘要和我的标记', 'notes/' + i, '查看笔记')}
 ${row('录播与作业', w?.status === '已批改' ? '已批改 · ' + esc(w.grade) + ' 分，查看老师评语' : w?.status === '已退回' ? '老师已退回，请查看修改意见' : w?.status || '可回看示范微课并提交作业', 'learn/' + i, w?.status === '已批改' ? '看反馈' : w?.status === '待批改' ? '看作答' : '去完成')}
 ${row('学习记录', '查看答题记录与复习建议', 'growth/' + i, '看进度')}</section>`
     : gate(i)
 }
 ${tasks.map((k) => row(courses[k].title, '这门课还有待处理的学习任务', 'student/' + k, '去查看')).join('')}</div>`;
  }
  function mount(route, i, db, select, gate, activate) {
    const v = F.read(i);
    if (route === 'platform') platform(i, v, db, activate);
    if (route === 'teacher') teacher(i, v, db);
    if (route === 'student') student(i, v, db, select, gate);
    // Re-read derived totals when another classroom tab changes data. Ignore heartbeats.
    const onStorage = (e) => {
      if (!e.key?.startsWith('xw-') || $('modal').open) return;
      if (route === 'platform' && e.key.startsWith('xw-progress-')) return;
      if (e.key.startsWith('xw-lesson-15-')) {
        try {
          const a = JSON.parse(e.oldValue),
            b = JSON.parse(e.newValue);
          if (
            a &&
            b &&
            a.seen &&
            b.seen &&
            JSON.stringify({ ...a, seen: 0 }) === JSON.stringify({ ...b, seen: 0 })
          )
            return;
        } catch {}
      }
      const offset = window.scrollY;
      renderRoute();
      window.scrollTo(0, offset);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }
  function map() {
    const blocks = [
      [
        '招生运营',
        '获客与转化',
        [
          ['GEO 招生', '选题库', '图文与短视频', '账号矩阵', '分发与追踪'],
          ['咨询与线索', '试听预约', '渠道归因', '顾问跟进', '线索转化'],
          ['订单与会员', '课程商品', '班级名额', '会员权益', '退费管理'],
        ],
      ],
      [
        '教学管理',
        '课前与课中',
        [
          ['课程中心', '课程体系', '讲义与题库', '课时管理', '录播资源'],
          ['教务排课', '班级分配', '师资排班', '冲突检测', '调课与补课'],
          ['直播教学', '班型配置', '开课检测', '连麦与互动', '录制与回放'],
        ],
      ],
      [
        '学习服务',
        '课后与续学',
        [
          ['学员档案', '学习轨迹', '出勤记录', '学习权益', '家校沟通'],
          ['AI 助教', '课堂笔记', '知识问答', '教师复核', '个性化建议'],
          ['作业与测评', '任务布置', '作业批改', '错题复练', '阶段测评'],
        ],
      ],
      [
        '机构治理',
        '数据与权限',
        [
          ['经营分析', '招生漏斗', '出勤分析', '完课与续报', '教学评价'],
          ['财务结算', '收支对账', '课消统计', '课酬结算', '发票管理'],
          ['系统管理', '校区与组织', '角色权限', '服务集成', '操作审计'],
        ],
      ],
    ];
    app.innerHTML = `<div class="hubPage mapPage">
      <div class="hubHead"><div><h1>平台业务框架</h1><p>按机构日常分工查看模块范围。此页展示规划，具体演示从左侧菜单进入。</p></div><a href="#architecture" class="campLink">技术架构 →</a></div>
      <div class="mapLine"><div><span>向唯课堂</span><strong>机构管理平台</strong></div>
      <nav aria-label="按业务查看框架">${['全部模块', ...blocks.map((b) => b[0])].map((label, n) => `<button data-map="${n}" aria-pressed="${n === 0}">${label}</button>`).join('')}</nav></div>
      <section class="mapRows">${blocks
        .map(
          ([k, d, rows], n) => `<section class="mapRow" data-section="${n + 1}">
        <div><small>0${n + 1}　/　${d}</small><h2>${k}</h2></div>
        ${rows.map(([name, ...items]) => `<div><h3>${name}</h3><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}
      </section>`,
        )
        .join(
          '',
        )}</section><p class="hubFine">功能范围示意 · 业务模块可按机构需求组合，演示数据仅保存在当前浏览器。</p></div>`;
    const tabs = app.querySelectorAll('[data-map]');
    tabs.forEach(
      (t) =>
        (t.onclick = () => {
          tabs.forEach((x) => x.setAttribute('aria-pressed', String(x === t)));
          app
            .querySelectorAll('[data-section]')
            .forEach(
              (row) =>
                (row.hidden = t.dataset.map !== '0' && t.dataset.map !== row.dataset.section),
            );
        }),
    );
  }
  return { home, architecture, mount, shell, icon, map };
})();
