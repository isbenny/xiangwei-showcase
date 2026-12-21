// A trial is scoped to one workflow. Never include a learner's identity or notes in a handout.
const Pilot = (() => {
  const aims = [
    {
      name: '发现没跟上的学员',
      title: '一次答错之后，谁负责跟进？',
      sample: '从错题安排复练',
      route: 'tour',
      flow: '学员答错 → 教师核对错因 → 指定讲解片段 → 学员换题复练 → 教师核对结果',
      test: '用两名测试学员答同一道题。只给答错的人安排复练。另一人收不到任务，首次错答、重试和最终结果都能追溯。',
      metric:
        '统计已布置人数、完成复练人数、复练答对人数。对照同一知识点的两道题，单次答对不代表掌握。',
      unit: '跟进一次错题',
      asset: '一份脱敏讲义、两道同知识点题目、一次教务跟进样例',
      lead: '授课老师与班主任',
      proof: '错题、老师提示、复练结果可在本机切换角色查看。',
    },
    {
      name: '减少老师整理笔记的时间',
      title: '老师能否只核对重点和易错点？',
      sample: '用一段讲义试做',
      route: 'notes/0/teacher',
      flow: '导入课堂文字 → 提取要点和出处 → 老师修改确认 → 学员领取 → 按讲义提问',
      test: '故意加入两个容易混淆的数字。老师可追溯原句并改稿，发放前学员看不到草稿。材料外的问题应提示核实。',
      metric:
        '同一份材料，记录手写与辅助整理的总用时，包含校对、修改和发放。逐项记录漏掉或写错的知识点。',
      unit: '整理一节课的笔记',
      asset: '一份授权脱敏的课程文字、老师认可的笔记、两道常见问题',
      lead: '教研负责人和授课老师',
      proof: '公开版按原文提取，本机版可调用千问。系统未接入语音转写。',
    },
    {
      name: '让缺课学员补课交作业',
      title: '错过直播，怎样补齐这节课？',
      sample: '看录播和交作业',
      route: 'learn/0',
      flow: '判断听课权限 → 录播补课 → 提交作业 → 老师退回并写评语 → 学员订正 → 老师复核',
      test: '分别用有效会员和无权限账号打开同一回放。有效会员可续看并重交，无权限账号不能获取媒体或提交。老师能核对两版作业。',
      metric: '按课次统计应补课人数、实际提交人数、退回后重交人数。把播放记录与作业结果分开统计。',
      unit: '跟进一位缺课学员',
      asset: '一段授权录播、会员有效期规则、一份作业及退回样例',
      lead: '教务和批改老师',
      proof: '样例可模拟会员权限、回放、提交与重交。服务端鉴权待开发。',
    },
    {
      name: '制作课程图文与 GEO 试听页',
      title: '一节课能否复用成可审核的招生内容？',
      sample: '试做一套课程图文',
      route: 'clips/0/xhs',
      flow: '确认可用片段 → 选教学亮点 → 制作图文和试听页 → 教研审核 → 运营导出',
      test: '从一节授权课选出一个知识点，验证片段起止、字幕、图文中的例题和试听入口。未授权素材、学员昵称与作业不得出现在成品中。',
      metric:
        '记录从选段到审核通过的总用时、返工次数和合格素材数。试听转化要在实际投放后另行验证。',
      unit: '制作一组课程素材',
      asset: '一段获准对外展示的课程、品牌规范、试听入口与素材授权说明',
      lead: '运营和教研负责人',
      proof: '示范课可导出图文和公开问答页。实际搜索收录、引用及试听转化待验证。',
    },
    {
      name: '核对排课、到课与补课',
      title: '课表发布后，缺席学生有人跟进吗？',
      sample: '打开教务总览',
      route: 'platform',
      flow: '教务发布课表 → 老师开课 → 学生签到 → 教务指派补课 → 学生回看 → 平台核对',
      test: '用两名测试学生参加同一课次。一人签到，一人缺席。只给缺席者安排补课，跳到片尾不能算完成。补课后保留直播缺席，名单与导出结果一致。',
      metric:
        '分别核对应到、签到、已安排补课、已完成补课的人数。记录教务整理名单和逐一跟进的时间。覆盖率只反映播放，不代表学会。',
      unit: '核对一节课的到课与补课',
      asset: '一份脱敏课表、演示名单和机构的补课完成规则',
      lead: '教务负责人和授课老师',
      proof:
        '单席位模拟签到。补课使用示范微课，覆盖 95% 计为完成。跨设备同步、账号隔离、云回放与外部通知待接入。',
    },
    {
      name: '验证直播流畅度与断线恢复',
      title: '学员遇到弱网，能否回到原课堂？',
      sample: '打开课前检测',
      route: 'experience/check',
      flow: '检查设备 → 双端入课 → 翻页答题 → 切换网络 → 重进核对',
      test: '用两台授权终端完成一次入课和一次断线重进，核对音画、课件位置、签到和答题记录。',
      metric: '按终端和网络分别记录首帧、播放中断、重进用时和重复签到次数。记录样本总数和失败数。',
      unit: '完成一次入课与重连测试',
      asset: '两台授权终端、两种网络、测试账号和一份课件',
      lead: '机构技术负责人和授课老师',
      proof: '可测样片播放及本机消息往返。云教室独立运行，跨网连麦质量待现场实测。',
    },
  ];
  const contexts = [
    ['已有教学平台', '优先复用原平台，核对登录、课次、学员与学习事件接口。先用脱敏样例验证映射。'],
    ['微信群和表格', '从最小班级名册开始，约定课次编号和老师权限。微信通知与账号绑定另行核实。'],
    ['从零搭建', '先建一门课、一组师生和两类权限，明确免费与会员内容范围。首轮暂缓交易与分销。'],
    ['待确认', '先由教务画出当前流程，确认课程、学员和会员信息由谁维护。'],
  ];
  const modes = [
    ['小班互动', '验证师生双向音视频、断线重进和课件同步。确认同时连麦人数。'],
    ['大班公开课', '先确认峰值观众和延迟要求，验证分发、问答管理及直播转回放。'],
    ['录播为主', '该目标还需一节直播测试课，须先确认直播条件。'],
    ['待确认', '用一节课核对互动方式、观看终端、回放时限和授权范围。'],
  ];
  const profiles = [
    {
      label: '错题跟进与复练',
      teaching: [
        '两名学生回答同一道随堂题，分别核对首答、讲评和复练。',
        '抽取一次随堂测验，核对批量分配是否漏发或重复。',
        '选一个视频停顿点出题，核对回看后能否继续复练。',
      ],
      outcome: '教师能找到需要帮助的学生，并看到同一知识点的复练结果。',
      limit: '全科题库迁移、自动判定知识掌握程度',
      target: '复练完成时限、复练达标口径',
      cases: [
        ['识别错题', '两人完成同一道题，首次答案和错因可回查。', '首答明细'],
        ['定向分配', '只向答错者布置复练，另一名学生看不到任务。', '任务名单对照'],
        ['复练追踪', '教师查看首次和重试结果，原答案与讲评仍保留。', '复练前后记录'],
      ],
    },
    {
      label: 'AI 课堂笔记与审核',
      teaching: [
        '从一次师生问答提炼易错点，去除学生身份后由老师核稿。',
        '抽取讲义和公开问答各一段，核对笔记出处与发放范围。',
        '用带时间码的字幕核对重点，并让学生从笔记定位原片段。',
      ],
      outcome: '老师核对原句和数据后再发放，学生拿到审核过的同一份笔记。',
      limit: '全量历史录音转写、无人审核自动发布',
      target: '允许的纠错次数、整理用时上限',
      cases: [
        ['原文核对', '标出两个易混数字，检查每条关键结论能否找到出处。', '原文与摘录对照'],
        ['教师审核', '发放前学生看不到草稿，发放后只展示教师确认版。', '师生版本对照'],
        ['越界提问', '分别问讲义内外的问题，材料不足时提示核实，不补写事实。', '问答样本'],
      ],
    },
    {
      label: '会员回放与作业订正',
      teaching: [
        '用同一班级的有效和失效账号，对照回放与作业权限。',
        '确认公开试听与会员回放的分界，分别核查两类访问记录。',
        '核对有效期前后的播放权限、续看位置与订正记录。',
      ],
      outcome: '缺席会员能补看、交作业并按反馈重交，教师能核对两版答案。',
      limit: '支付续费、历史会员批量迁移',
      target: '回放有效期、作业订正时限',
      cases: [
        ['权限隔离', '用有效和失效账号访问同一课，服务端拒绝无权限播放及提交。', '授权与拒绝记录'],
        ['断点续看', '中途退出再进入，核对播放进度，提交后教师可见。', '播放位置与提交单'],
        ['退回订正', '教师退回后学生能重交，两轮答案、评语和时间均可追溯。', '两版作业对照'],
      ],
    },
    {
      label: '招生内容与公开试听',
      teaching: [
        '用授权片段展示教学方法，核对图文不含学生身份或原声。',
        '从一段公开讲解提取例题和问答，核对访客能直接试听。',
        '只用已授权的试看区间，核对预览页无完整课程地址。',
      ],
      outcome: '教研能核对课程事实与素材授权，访客能从公开问答直接进入试听。',
      limit: '自动对外发帖、搜索排名与获客承诺',
      target: '审核人、发布渠道与试听统计口径',
      cases: [
        [
          '素材审查',
          '逐项核对授权，导出物不包含学生身份、成绩或私人入课链接。',
          '授权清单与导出件',
        ],
        ['教学事实', '核对讲解、图文与公开问答，数字和单位一致，未确认费用留空。', '讲义核对表'],
        ['试听路径', '用访客窗口打开问答页，进入对应试听并完成随堂题。', '访问路径与结果'],
      ],
    },
    {
      label: '到课核对与缺席补课',
      teaching: [
        '用同一课次的两名测试学生，一人签到、一人缺席，核对补课名单。',
        '按课次汇总签到，核对重复进入和中途离开的计数规则。',
        '该目标还需一节直播测试课，须先确认直播条件。',
      ],
      outcome: '教务能从一张名单区分出席、缺席和已补课的学生，明确下一步跟进对象。',
      limit: '全校课表迁移、自动群发通知与收费',
      target: '有效观看比例、补课完成时限',
      cases: [
        ['课表一致', '调整一节课后，平台、教师和学生看到的课次、时间与权限一致。', '三端课表对照'],
        [
          '缺席识别',
          '两人中仅一人签到。教务只为缺席者安排补课，重复签到不增加人数。',
          '出勤和补课名单',
        ],
        [
          '补课核销',
          '跳到片尾不计完成。达到约定进度后保留缺席事实，导出明细与页面一致。',
          '观看区间与导出表',
        ],
      ],
    },
    {
      label: '直播体验与断线恢复',
      outcome: '在客户实际终端和网络下验证入课与恢复，确认中断前后的课件和学习记录一致。',
      limit: '全校并发压测、生产服务等级保证',
      target: '终端与网络、首帧和重进用时上限',
      cases: [
        ['双端入课', '两台授权设备分别进入同一课堂，记录首帧用时和失败原因。', '分端计时记录'],
        ['授课同步', '翻页、批注并完成互动，学生看到相同课件，教师收到作答。', '双端操作记录'],
        [
          '中断恢复',
          '切换网络后重进原课，记录恢复时间，核对课件位置，无重复签到。',
          '重进前后对照',
        ],
      ],
    },
  ];
  const initial = 4;
  function delta(before, after, unit) {
    if ([before, after].some((v) => !String(v ?? '').trim()))
      return '用时待实测。请按相同工作量记录人工和试点流程的总分钟数。';
    const a = Number(before),
      b = Number(after);
    if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0 || b < 0 || a > 100000 || b > 100000)
      return '用时待确认。请输入有效的非负分钟数。';
    const d = Math.round((a - b) * 100) / 100;
    return (
      unit +
      '，原流程 ' +
      a +
      ' 分钟，试点 ' +
      b +
      ' 分钟，' +
      (d === 0 ? '用时相同' : (d > 0 ? '减少 ' : '增加 ') + Math.abs(d) + ' 分钟') +
      '。仅代表本次输入。'
    );
  }
  function plan({ aim, context, mode, before, after }) {
    const goal = aims[aim],
      entry = contexts[context],
      lesson = modes[mode];
    return [
      ['首轮范围', goal.flow],
      ['对接方式', entry[0] + '。' + entry[1]],
      ['授课验证', lesson[0] + '。' + (profiles[aim].teaching?.[mode] || lesson[1])],
      ['验收动作', goal.test],
      ['衡量方式', goal.metric],
      ['工时对照', delta(before, after, goal.unit)],
      [
        '试点准备',
        '请' + goal.lead + '准备' + goal.asset + '。先用测试账号核对流程，双方共同记录结果。',
      ],
      ['当前演示', goal.proof + ' 演示在同一浏览器内完成。'],
      ['待确认', '正式环境、授权与数据留存、系统接口、并发与验收目标、排期和费用。'],
    ];
  }
  function attendanceLine(metrics) {
    return `本节应到 ${metrics.rows.length} 人，直播签到 ${metrics.arrived} 人，未到 ${metrics.rows.length - metrics.arrived} 人。已安排补课 ${metrics.waiting + metrics.recovered} 人，已完成 ${metrics.recovered} 人。仅为本机演示，不代表教学效果。`;
  }

  const brand = '湖南向唯科技有限公司';
  const safe = (v) =>
    String(v ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  const clean = (s, n) =>
    String(s ?? '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, n);
  const pending = (text) =>
    !text || /^(?:待确认|待填|待补充|待验证|待定|暂无|无|[-—.。]+|n\/a|tbd)$/i.test(text);
  const statusOptions = ['待验证', '符合', '不符合', '待复测'];
  function review(input = {}, evidence = null, now = Date.now()) {
    const index = (n, list, fallback) => (Number.isInteger(n) && list[n] ? n : fallback);
    const aim = index(input.aim, aims, initial),
      context = index(input.context, contexts, 3),
      mode = index(input.mode, modes, 3);
    const profile = profiles[aim],
      goal = aims[aim];
    const project = clean(input.project, 26) || '试点机构待确认',
      target = clean(input.target, 54);
    const rows = Object.fromEntries(plan({ ...input, aim, context, mode }));
    const itemLabels = profile.cases.map(([name, test, proof], n) => {
      const record = input.tests?.[n],
        ref = clean(record?.ref, 48);
      const result = index(record?.result, statusOptions, 0);
      return {
        name,
        test,
        proof,
        ref,
        result,
        state: result === 1 && pending(ref) ? '缺少依据' : statusOptions[result],
      };
    });
    const passed = itemLabels.filter((r) => r.state === '符合').length;
    const blockers = itemLabels.filter((r) => r.result === 2 || r.result === 3);
    const gaps = [
      ...(context === 3 ? ['现有系统'] : []),
      ...(mode === 3 ? ['授课形式'] : []),
      ...(pending(target) ? [profile.target] : []),
    ];
    const conflict = mode === 2 && [initial, 5].includes(aim);
    if (conflict) gaps.push('录播之外的直播测试课次');
    let decision = '待验证',
      next = '先核对测试账号与资料授权，按清单逐项记录实际结果。';
    if (blockers.length) {
      decision = '需复测';
      next = '先复现「' + blockers[0].name + '」中的问题，记录修复版本，用同一组样本复测。';
    } else if (itemLabels.some((r) => r.state === '缺少依据')) {
      decision = '待补依据';
      next = '为标记符合的项目补充可核对的记录编号，再提交双方复核。';
    } else if (passed < 3 && passed > 0) {
      decision = '验证中';
      next = '继续验证「' + itemLabels.find((r) => r.result === 0).name + '」，保留失败样例。';
    } else if (gaps.length) {
      decision = '待确认';
      next = '由机构先确认' + gaps.join('、') + '，再共同确定可执行的验收口径。';
    } else if (passed === 3) {
      decision = '待双方复核';
      next = '核对原始记录和约定指标，再决定扩大试点、调整范围或暂缓。';
    }
    const session =
      aim === initial && evidence ? evidence.topic + '　' + attendanceLine(evidence.metrics) : '';
    return {
      aim,
      context,
      mode,
      project,
      goal,
      profile,
      session,
      passed,
      decision,
      next,
      date: new Date(now + 8 * 3600000).toISOString().slice(0, 10),
      tests: itemLabels,
      flow: goal.flow.split(' → '),
      target: pending(target) ? profile.target + '待确认' : target,
      approach: rows.对接方式,
      teaching: rows.授课验证,
      time: rows.工时对照,
      gaps,
    };
  }
  const pairs = (m) => [
    ['机构准备', m.goal.lead + '提供' + m.goal.asset + '。'],
    ['向唯验证', '按约定流程配置测试样例，整理' + m.tests.map((t) => t.proof).join('、') + '。'],
    ['共同复核', '对照原始记录核查差异，形成问题清单、复测记录和下一步建议。'],
  ];
  const excludes = (m) =>
    '首轮暂不含' + m.profile.limit + '。数据留存、正式环境、排期与费用待双方确认。';
  const disclaimer = '仅供试点评审，结果由现场人员填写，正式验收以双方确认为准。';
  function markdown(m) {
    const plain = (v) => safe(v).replace(/([\\\[\]*_#`|])/g, '\\$1');
    return [
      '# ' + m.profile.label + ' · 试点方案',
      [brand, plain(m.project), m.date, '讨论稿'].join('　/　'),
      '## 01　范围与分工',
      m.profile.outcome,
      m.goal.flow,
      '接入建议　' + m.approach,
      '授课验证　' + m.teaching,
      ...pairs(m).map(([k, v]) => '**' + k + '**　' + v),
      '本轮建议　' + m.decision + '　' + m.next,
      '演示边界　' + m.goal.proof,
      excludes(m),
      '## 02　验收记录',
      '验收约定　' + plain(m.target),
      '衡量方式　' + m.goal.metric,
      ...m.tests.map(
        (r, i) =>
          `### ${i + 1}. ${r.name}　/　${r.state}\n\n${r.test}\n\n核对材料　${r.proof}　　现场记录　${plain(r.ref) || '待补充'}`,
      ),
      '用时对照　' + m.time,
      m.session && '演示汇总　' + plain(m.session),
      '## 评审建议　' + m.decision,
      m.passed + ' / 3 项有依据且符合',
      m.next,
      disclaimer,
    ]
      .filter(Boolean)
      .join('\n\n');
  }
  function paper(m) {
    const top = (
      n,
      title,
    ) => `<div class="rpBrand"><b><svg width="28" height="28" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="13" fill="#244de9"/><path fill="#fff" d="M8 12h9l7 9 7-9h9L28 27l7 9h-9l-7-9L8 12Z"/><path fill="#7ee3ff" d="m8 36 8-10 5 6-3 4H8ZM32 27l8-10v12l-4 4-4-6Z"/></svg>向唯课堂</b><span>${title}　 /　 0${n}</span></div>
    <div class="rpMeta"><span>${safe(m.project)}</span><span>${m.date}　·　讨论稿</span></div>`;
    const foot = (n) =>
      `<div class="rpFoot"><b>${brand}</b><span>向唯课堂　 /　 0${n} — 02</span></div>`;
    const headline = (n, t) => `<h3><span>${n}</span>${t}</h3>`;
    const list = (rows) =>
      `<dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${safe(v)}</dd></div>`).join('')}</dl>`;
    return `<article class="rp" aria-label="试点方案概览">${top(1, '试点方案')}
    <h2>${m.profile.label}</h2><p class="rpLead">${m.profile.outcome}</p>
    <ol class="rpFlow">${m.flow.map((item) => `<li>${item}</li>`).join('')}</ol>
    ${headline('01', '首轮范围')}
    ${list([
      ['接入建议', m.approach],
      ['授课验证', m.teaching],
      ['验收约定', m.target],
    ])}
    ${headline('02', '实施分工与交付物')}${list(pairs(m))}
    <div class="rpDecision"><b>本轮建议　·　${m.decision}</b><p>${m.next}</p></div>
    ${headline('03', '演示与实施边界')}<div class="rpBound">${m.goal.proof} ${excludes(m)}</div>${foot(1)}</article>
    <article class="rp" aria-label="试点验收清单">${top(2, '验收记录')}
    <h2>${m.profile.label} · 验收清单</h2><p class="rpLead">${m.goal.metric}</p>
    <div class="rpBound"><b>验收约定　</b>${safe(m.target)}</div>
    <div class="rpTests">${m.tests.map((r, i) => `<section><div><b>0${i + 1}　${r.name}</b><strong class="rpState ${r.state === '符合' ? 'ok' : r.result ? 'warn' : ''}">${r.state}</strong></div><p>${r.test}</p><small>核对材料　${r.proof}　 /　 现场记录　${safe(r.ref) || '待补充'}</small></section>`).join('')}</div>
    ${list([['实测用时', m.time], ...(m.session ? [['演示汇总', m.session]] : [])])}
    <div class="rpDecision"><b>评审建议　·　${m.decision}</b><span>${m.passed} / 3 项有依据且符合</span><p>${m.next}</p></div>
    <p class="rpNote">${disclaimer}</p>${foot(2)}</article>`;
  }
  function standalone(model, css) {
    return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${model.profile.label} · 向唯课堂试点方案</title><style>${css}</style></head><body class="reportFile"><main class="rpBook">${paper(model)}</main></body></html>`;
  }

  function mount(evidence) {
    const scope = location.hash.split('/')[1];
    const preset = { drill: 0, notes: 1, work: 2, geo: 3, attendance: 4, live: 5 }[scope];
    const key =
      'xw-trial-17-' +
      (evidence
        ? 'class-' + evidence.i + '-' + evidence.stamp
        : Number.isInteger(preset)
          ? preset
          : 'overview');
    let saved = {},
      sessionOk = true;
    try {
      saved = JSON.parse(sessionStorage.getItem(key)) || {};
    } catch {
      sessionOk = false;
    }
    const start = review({ aim: preset, ...saved });
    const samples = new Map(Array.isArray(saved.samples) ? saved.samples : []);
    const goals = new Map(Array.isArray(saved.goals) ? saved.goals : []);
    const options = (items, selected) =>
      items
        .map(
          (x, i) => `<option value="${i}" ${selected === i ? 'selected' : ''}>${safe(x)}</option>`,
        )
        .join('');
    const panel = document.createElement('div');
    panel.className = 'trial';
    app.append(panel);
    const icon = Campus.icon;
    panel.innerHTML = `<div class="trialTop"><div><h1>试点方案</h1><p>根据一节课的实际流程，约定验证范围和验收依据。</p></div>
    <div class="tools"><button id="readTrial" aria-pressed="false">${icon('M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0')}客户预览</button><button class="btn" id="sendTrial">${icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')}导出方案</button></div></div>
    <div class="trialGrid">
    <section class="trialControl" aria-label="试点编辑"><div class="trialNav"><button id="scopeTab" aria-controls="scopeForm">01　方案设置</button><button id="recordTab" aria-controls="recordForm">02　验收记录</button></div>
    <div id="scopeForm">
      <label>试点目标<select id="pilotAim">${options(
        profiles.map((x) => x.label),
        start.aim,
      )}</select></label>
      <label>机构简称 <small>选填</small><input id="pilotOrg" maxlength="26" placeholder="未填写时显示待确认" autocomplete="off" value="${safe(saved.project)}"></label>
      <div class="trialPair"><label>现有系统<select id="pilotContext">${options(
        contexts.map((x) => x[0]),
        start.context,
      )}</select></label>
      <label>授课形式<select id="pilotMode">${options(
        modes.map((x) => x[0]),
        start.mode,
      )}</select></label></div>
      <label>验收约定 <small>可稍后补充</small><textarea rows="2" maxlength="54" id="pilotTarget"></textarea></label>
      <p class="trialCaution" id="trialGap"></p>
      <a id="tryPilot" target="_blank" rel="noopener"></a>
      <button class="btn trialNext" id="nextTrial">填写验收记录 →</button></div>
    <div id="recordForm" hidden>
      <div class="trialLabel"><strong id="trialScope"></strong><span id="countTrial"></span></div>
      <p>按现场结果填写。选择「符合」时请附记录编号或可核对的说明。</p>
      ${[0, 1, 2].map((i) => `<div class="recordInput"><label><b id="labelTest${i}"></b><select aria-describedby="actionTest${i}" id="checkTest${i}">${options(statusOptions, 0)}</select></label><p class="mobileTest" id="actionTest${i}"></p><input id="proofTest${i}" maxlength="48" autocomplete="off"><small hidden class="missingProof">请填写可核对的记录或说明。</small></div>`).join('')}
      <details><summary>工时对照 · 选填</summary><p id="pilotUnit"></p><div class="trialPair">
      <label>原流程（分钟）<input id="pilotBefore" type="number" inputmode="decimal" min="0" max="100000" step="0.01" placeholder="待测"></label>
      <label>试点（分钟）<input id="pilotAfter" type="number" inputmode="decimal" min="0" max="100000" step="0.01" placeholder="待测"></label></div><p id="trialTime"></p></details>
    </div>
    <small id="draftInfo"></small>
    </section>
    <div class="trialDoc"><div class="trialBar"><b id="pageLabel"></b><span id="paperState" role="status"></span></div><div id="pilotPaper" class="rpBook"></div></div>
    </div>`;
    let page = 0,
      preview = false,
      model;
    const scopeValues = () => ({
      aim: +$('pilotAim').value,
      context: +$('pilotContext').value,
      mode: +$('pilotMode').value,
      project: $('pilotOrg').value,
    });
    const idFor = () => JSON.stringify(Object.values(scopeValues()).map((v) => String(v).trim()));
    const sampleKey = () => JSON.stringify([idFor(), $('pilotTarget').value.trim()]);
    const readRecords = () => ({
      before: $('pilotBefore').value,
      after: $('pilotAfter').value,
      tests: [0, 1, 2].map((i) => ({
        result: +$('checkTest' + i).value,
        ref: $('proofTest' + i).value,
      })),
    });
    function restore() {
      const draft = samples.get(sampleKey()) || {};
      $('pilotBefore').value = draft.before || '';
      $('pilotAfter').value = draft.after || '';
      for (let i = 0; i < 3; i++) {
        $('checkTest' + i).value = String(draft.tests?.[i]?.result || 0);
        $('proofTest' + i).value = draft.tests?.[i]?.ref || '';
      }
    }
    function syncPage() {
      $('scopeForm').hidden = !!page;
      $('recordForm').hidden = !page;
      $('scopeTab').setAttribute('aria-pressed', String(!page));
      $('recordTab').setAttribute('aria-pressed', String(!!page));
      $('pageLabel').textContent = page ? '02 / 02　验收清单' : '01 / 02　方案概览';
      $('paperState').textContent = model.decision;
      panel
        .querySelectorAll('.rp')
        .forEach((el, n) => el.classList.toggle('hiddenSheet', !preview && page !== n));
    }
    function draw(e) {
      const scopeData = scopeValues();
      const profile = profiles[scopeData.aim];
      const field = e?.target?.id;
      if (field === 'pilotTarget') {
        goals.set(idFor(), $('pilotTarget').value);
        restore();
      } else if (!e || ['pilotAim', 'pilotMode', 'pilotContext', 'pilotOrg'].includes(field)) {
        $('pilotTarget').value = goals.get(idFor()) || '';
        restore();
      } else samples.set(sampleKey(), readRecords());
      if (e && sessionOk) {
        try {
          sessionStorage.setItem(
            key,
            JSON.stringify({ ...scopeData, samples: [...samples], goals: [...goals] }),
          );
        } catch {
          sessionOk = false;
        }
      }
      $('draftInfo').textContent =
        (sessionOk ? '草稿仅保留在当前标签页，不同范围和约定分别保存。' : '当前仅支持本页编辑。') +
        '请勿填写学生个人资料。';
      model = review({ ...scopeData, ...readRecords(), target: $('pilotTarget').value }, evidence);
      $('pilotTarget').placeholder = profile.target;
      $('trialGap').textContent = model.gaps.length
        ? '待确认　' + model.gaps.join('、')
        : '范围已填写，可现场逐项核对。';
      $('pilotUnit').textContent = model.goal.unit + '，两次均计入人工复核。';
      $('trialTime').textContent = model.time;
      $('trialScope').textContent = profile.label;
      $('countTrial').textContent = model.passed + ' / 3';
      $('tryPilot').href = '#' + model.goal.route + (model.session ? '/' + evidence.i : '');
      $('tryPilot').textContent = model.goal.sample + ' ↗';
      model.tests.forEach((r, i) => {
        $('labelTest' + i).textContent = r.name;
        $('actionTest' + i).textContent = r.test;
        const el = $('proofTest' + i);
        el.placeholder = r.proof + ' · 记录编号或说明';
        el.setAttribute('aria-label', r.name + '的依据');
        el.setAttribute('aria-invalid', String(r.state === '缺少依据'));
        el.parentElement.querySelector('.missingProof').hidden = r.state !== '缺少依据';
      });
      $('pilotPaper').innerHTML = paper(model);
      syncPage();
    }
    function tab(n) {
      page = n;
      syncPage();
      panel.scrollIntoView({ block: 'start' });
      (page ? $('recordTab') : $('scopeTab')).focus({ preventScroll: true });
    }
    $('scopeTab').onclick = () => tab(0);
    $('recordTab').onclick = $('nextTrial').onclick = () => tab(1);
    panel.querySelector('.trialControl').addEventListener('input', draw);
    const previewLabel = $('readTrial').innerHTML;
    $('readTrial').onclick = () => {
      preview = !preview;
      document.body.classList.toggle('trialPreview', preview);
      $('readTrial').setAttribute('aria-pressed', String(preview));
      $('readTrial').innerHTML = preview ? '← 返回编辑' : previewLabel;
      syncPage();
      window.scrollTo(0, 0);
    };
    panel.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && preview) {
        $('readTrial').click();
        $('readTrial').focus();
      }
    });
    $('sendTrial').onclick = () => {
      dialog(
        '导出试点方案',
        `<div class="trialExports"><p>包含方案概览和验收清单，请在分享前核对机构简称与现场记录。</p>
        <a id="saveWeb"><b>下载独立网页</b><span>离线阅读 · 保留排版</span></a>
        <button id="printPilot"><b>打印 / 存为 PDF</b><span>A4 纵向 · 建议关闭页眉和页脚</span></button>
        <a id="savePilot"><b>下载可编辑文本</b><span>Markdown · 适合继续修改</span></a></div>`,
      );
      const css =
        document.querySelector('style[data-report]')?.textContent ||
        Array.from(
          document.querySelector('link[href^="report.css"]').sheet.cssRules,
          (r) => r.cssText,
        ).join('\n');
      const links = [
        ['saveWeb', 'html', 'text/html', standalone(model, css)],
        ['savePilot', 'md', 'text/markdown', markdown(model)],
      ].map(([id, ext, type, content]) => {
        const link = $(id);
        link.href = URL.createObjectURL(new Blob([content], { type: type + ';charset=utf-8' }));
        link.download = '向唯课堂-' + model.profile.label + '-' + model.date + '.' + ext;
        link.onclick = () => {
          $('modal').close();
          note('已请求下载，请在浏览器的下载列表中查看。');
        };
        return link.href;
      });
      $('modal').addEventListener(
        'close',
        () => {
          setTimeout(() => links.forEach((url) => URL.revokeObjectURL(url)), 30000);
        },
        { once: true },
      );
      $('printPilot').onclick = () => {
        $('modal').close();
        window.print();
      };
    };
    draw();
  }
  return { mount, delta, plan, attendanceLine, review, markdown, paper, standalone, profiles };
})();
if (typeof module !== 'undefined') module.exports = Pilot;
