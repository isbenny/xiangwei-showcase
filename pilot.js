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
      name: '把课程做成招生素材',
      title: '一节课能否复用成可审核的招生内容？',
      sample: '试做一套课程图文',
      route: 'clips/0/xhs',
      flow: '确认可用片段 → 选教学亮点 → 生成竖屏短片和六页图文 → 教研审核 → 运营导出',
      test: '从一节授权课选出一个知识点，验证片段起止、字幕、图文中的例题和试听入口。未授权素材、学员昵称与作业不得出现在成品中。',
      metric:
        '记录从选段到审核通过的总用时、返工次数和合格素材数。试听转化要在实际投放后另行验证。',
      unit: '制作一组课程素材',
      asset: '一段获准对外展示的课程、品牌规范、试听入口与素材授权说明',
      lead: '运营和教研负责人',
      proof: '内置微课可导出无声短片和图文包。示范图文来自预设讲义，未自动发帖。',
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
    ['录播为主', '先验证已有视频导入、有效期和断点续看。暂缓新建直播间。'],
    ['待确认', '用一节课核对互动方式、观看终端、回放时限和授权范围。'],
  ];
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
      ['授课验证', lesson[0] + '。' + lesson[1]],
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
  function mount(evidence) {
    const options = (items, selected) =>
      items
        .map((x, k) => `<option value="${k}" ${k === selected ? 'selected' : ''}>${x}</option>`)
        .join('');
    const panel = document.createElement('div');
    panel.className = 'pilotDesk';
    app.append(panel);
    panel.innerHTML = `<section class="nbCard pilotChoices"><h2>先试一节课</h2>
 <p>选一件最费力的事，和教研负责人一起定下怎么验收。</p>
 <label>最想解决的问题<select id="pilotAim">${options(
   aims.map((x) => x.name),
   aims.length - 1,
 )}</select></label>
 <label>现有教学方式<select id="pilotContext">${options(
   contexts.map((x) => x[0]),
   3,
 )}</select></label>
 <label>课程类型<select id="pilotMode">${options(
   modes.map((x) => x[0]),
   3,
 )}</select></label>
 <fieldset><legend>实测对照 · 可选</legend><p id="pilotUnit"></p><div><label>原流程 / 分钟<input id="pilotBefore" inputmode="decimal" type="number" min="0" max="100000" step="0.01" placeholder="待测"></label><label>试点 / 分钟<input id="pilotAfter" inputmode="decimal" type="number" min="0" max="100000" step="0.01" placeholder="待测"></label></div></fieldset>
 <a id="tryPilot"></a><small>只在本页计算。离开前请保存方案。</small></section>
 <section class="nbCard pilotResult"><article id="pilotPaper"></article>
 <div class="tools"><button class="btn" id="printPilot">打印 / 存为 PDF</button><button id="savePilot">下载方案</button><a href="#education">返回三端总览 →</a></div></section>`;
    let text = '';
    const samples = new Map();
    let lastAim = aims.length - 1;
    const draw = () => {
      const aim = +$('pilotAim').value,
        goal = aims[aim];
      const a = $('pilotBefore'),
        b = $('pilotAfter');
      if (aim !== lastAim) {
        samples.set(lastAim, [a.value, b.value]);
        [a.value, b.value] = samples.get(aim) || ['', ''];
        lastAim = aim;
      }
      const rows = plan({
        aim,
        context: +$('pilotContext').value,
        mode: +$('pilotMode').value,
        before: a.value,
        after: b.value,
      });
      const useSession = evidence && aim === aims.length - 1;
      if (useSession)
        rows.splice(1, 0, ['演示记录', evidence.topic + '　' + attendanceLine(evidence.metrics)]);
      $('pilotUnit').textContent = goal.unit + '，包含人工核对时间。';
      $('tryPilot').href = '#' + goal.route + (useSession ? '/' + evidence.i : '');
      $('tryPilot').textContent = goal.sample + ' →';
      const brand = '湖南向唯科技有限公司',
        subtitle = '向唯课堂　/　试点讨论稿';
      $('pilotPaper').innerHTML =
        `<div class="nbLine"><strong>${brand}</strong><small>${subtitle}</small></div><h2>${goal.title}</h2><dl>${rows.map(([name, body]) => `<div><dt>${name}</dt><dd>${esc(body)}</dd></div>`).join('')}</dl>`;
      text = [
        '# ' + goal.title,
        brand + '　·　' + subtitle,
        ...rows.map(([name, body]) => '## ' + name + '\n\n' + body),
      ].join('\n\n');
    };
    panel.querySelectorAll('select,input').forEach((x) => (x.oninput = draw));
    $('savePilot').onclick = () => download('向唯课堂-试点方案.md', text);
    $('printPilot').onclick = () => {
      const paper = $('pilotPaper').cloneNode(true);
      paper.removeAttribute('id');
      paper.className = 'nbPrint pilotSheet';
      document.body.append(paper);
      window.print();
      paper.remove();
    };
    draw();
  }
  return { mount, delta, plan, attendanceLine };
})();
if (typeof module !== 'undefined') module.exports = Pilot;
