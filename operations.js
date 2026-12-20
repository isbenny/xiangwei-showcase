// Separate the operational views from the editable source ledger.
function operations(spec, rows, update) {
  const [id, , group, , code, subject, a, b, states] = spec;
  const config = {
    enroll: ['ADMISSIONS', '招生进度', '按咨询阶段跟进', '课程顾问', '推进至下一阶段'],
    school: ['ACADEMIC', '课时核销', '查看剩余课时', '教务排课', '核销 1 课时'],
    repair: ['SERVICE', '工单分派', '按处理状态分组', '售后服务', '推进工单'],
    schedule: ['DELIVERY', '项目里程碑', '计划与实际投入', '交付管理', '标记待验收'],
    stock: ['INVENTORY', '分仓补货', '缺口从大到小', '库存管理', '标记已核对'],
    finance: ['RECEIVABLES', '合同回款', '逐笔核销应收', '财务管理', '登记收齐'],
    retail: ['RETURNS', '退款率分布', '预警线 8%', '店铺经营', '转入复盘'],
    ads: ['CAMPAIGNS', '投产比排名', '关注低于 2.5 倍的计划', '广告运营', '暂停计划'],
  }[id];
  const [brand, title, rule, dept, action] = config;
  const visual = $('ops'),
    panel = document.createElement('div');
  panel.className = 'opsNav';
  panel.innerHTML = `<span>${brand} &nbsp; / &nbsp; ${dept}</span><div>${XW.systems
    .filter((s) => s[2] === group)
    .map((s) => `<a href="#${s[0]}" class="${id === s[0] ? 'chosen' : ''}">${s[1]}</a>`)
    .join('')}</div>`;
  app.prepend(panel);
  let only = false,
    model;
  const byRow = (i, field = 'row') => app.querySelector('[' + 'data-' + field + '="' + i + '"]');
  const recordList = () => Array.from(app.querySelectorAll('tbody tr'));
  function filter() {
    let quantity = 0;
    const match = $('findRow').value.trim().toLowerCase();
    recordList().forEach((tr, i) => {
      tr.hidden =
        !!model &&
        ((only && !model.result[i]) ||
          !rows[i].slice(0, 2).join(' ').toLowerCase().includes(match));
      if (!tr.hidden) quantity++;
    });
    $('rowCount').textContent = quantity + ' / ' + rows.length + ' 条';
  }
  $('findRow').oninput = filter;
  $('exceptions').onclick = () => {
    only = !only;
    $('exceptions').setAttribute('aria-pressed', only);
    filter();
  };
  const tidy = (v) => v.toLocaleString('zh-CN');
  function inspect(i) {
    if (!model) return note('先修正明细输入，再操作。');
    const [tag, name, x, y, s] = rows[i];
    const allowed = {
      school: y < x && s === 0,
      finance: y < x,
      repair: s < 4,
      enroll: s < 3,
      schedule: s < 2,
      stock: s === 0,
      ads: s === 0,
      retail: s === 0,
    }[id];
    const message = {
      stock: '建议补货 ' + Math.max(0, x - y) + ' 件，本仓独立计算。',
      school: '剩余 ' + (x - y) + ' 课时。已完成课时的班级可在明细中办理结课。',
      finance:
        y > x
          ? '超收 ' + tidy(y - x) + ' 元，需人工查账。'
          : '剩余应收 ' + tidy(x - y) + ' 元，按合同逐笔核对。',
      repair: '已耗时 ' + y + ' 小时，约定 ' + x + ' 小时。',
      schedule: '已投入 ' + y + ' 人天，计划 ' + x + ' 人天。',
      enroll: '由' + x + '负责，已等待 ' + y + ' 小时。',
      retail: '退款率 ' + ((100 * y) / x).toFixed(2) + '%，按单品支付金额计算。',
      ads: '每投入 1 元带来 ' + (y / x).toFixed(2) + ' 元归因成交。',
    }[id];
    dialog(
      name,
      `<small>${tag}　/　${states[s]}　/　虚构记录</small><p class="tip">${message}</p><p>${a}　${tidy(x)}<br>${b}　${tidy(y)}</p><div class="tools"><button id="locate">定位明细</button>${allowed ? `<button id="advance" class="btn">${action}</button>` : ''}</div>`,
    );
    $('locate').onclick = () => {
      $('modal').close();
      $('findRow').value = tag;
      only = false;
      $('exceptions').setAttribute('aria-pressed', false);
      filter();
      byRow(i).scrollIntoView({ block: 'center' });
      byRow(i).focus();
    };
    if (allowed)
      $('advance').onclick = () => {
        if (id === 'school') byRow(i).value = y + 1;
        else {
          const next = { schedule: 3, stock: 1, finance: 2, retail: 1, ads: 1 };
          if (id === 'finance') byRow(i).value = x;
          byRow(i, 's').value = next[id] ?? s + 1;
        }
        $('modal').close();
        update();
        note('已更新演示记录 ' + tag);
      };
  }
  function view(summary) {
    model = summary;
    filter();
    if (!model) {
      visual.innerHTML = '<p>修正输入后将重新计算。</p>';
      return;
    }
    const tagged = rows.map(([tag, name, x, y, status], i) => ({
      i,
      tag,
      name,
      x,
      y,
      status,
      alert: model.result[i],
    }));
    let content;
    if (['enroll', 'repair'].includes(id)) {
      content = `<div class="lanes">${states
        .map((s, j) => {
          const cards = tagged.filter((o) => o.status === j);
          return `<div><div class="line">${s} <small>${cards.length}</small></div>${cards.map((o) => `<button data-inspect="${o.i}"><small>${o.tag}</small><b>${o.name}</b><span>${id === 'enroll' ? o.x + ' · ' + o.y + 'h' : o.y + ' / ' + o.x + 'h'}</span>${o.alert ? '<em>' + o.alert + '</em>' : ''}</button>`).join('') || '<small>暂无记录</small>'}</div>`;
        })
        .join('')}</div>`;
    } else if (id === 'schedule') {
      let position = 0,
        span = rows.reduce((sum, r) => sum + r[2], 0);
      content = `<div class="timeline">${tagged
        .map((o) => {
          const offset = position;
          position += o.x;
          return `<button data-inspect="${o.i}"><b>${o.name}</b><div><i style="left:${(100 * offset) / span}%;width:${(100 * o.x) / span}%"></i><i class="used ${o.alert ? 'warn' : ''}" style="left:${(100 * offset) / span}%;width:${(100 * Math.min(span - offset, o.y)) / span}%"></i></div><span>${o.y} / ${o.x} 人天</span><small>${states[o.status]}</small></button>`;
        })
        .join(
          '',
        )}<small>灰色为计划，彩色为实际。按计划顺序排列，超出总时长的部分请核对明细。</small></div>`;
    } else if (id === 'school') {
      content = `<div class="classList">${tagged.map((o) => `<button data-inspect="${o.i}"><small>${o.tag}　${states[o.status]}</small><b>${o.name}</b><span style="--angle:${(360 * o.y) / o.x}deg">${Math.round((o.y / o.x) * 100)}%</span>余 ${o.x - o.y} 课时</button>`).join('')}</div>`;
    } else {
      const measure = (o) =>
        ({
          stock: Math.max(0, o.x - o.y),
          finance: Math.max(0, o.x - o.y),
          retail: (o.y / o.x) * 100,
          ads: o.y / o.x,
        })[id];
      const sorted = tagged.sort((a, b) => measure(b) - measure(a)),
        top = Math.max(measure(sorted[0]), id === 'retail' ? 8 : id === 'ads' ? 2.5 : 1);
      const unit = { stock: ' 件', finance: ' 元', retail: '%', ads: '×' }[id];
      const count = tagged.filter((o) => o.alert).length;
      const label = {
        stock: '补货缺口',
        finance: '剩余应收',
        retail: '单品退款率',
        ads: '渠道 ROAS',
      }[id];
      content = `<div class="profiles"><div>${sorted.map((o) => `<button data-inspect="${o.i}"><b>${o.name}</b><span><i class="${o.alert ? 'warn' : ''}" style="width:${(100 * measure(o)) / top}%"></i></span><strong>${['retail', 'ads'].includes(id) ? measure(o).toFixed(2) : tidy(measure(o))}${unit}</strong></button>`).join('')}</div>
 <aside><small>${label}　/　重点关注</small><strong>${count} 项</strong>${
   sorted
     .filter((o) => o.alert)
     .slice(0, 3)
     .map((o) => `<button data-inspect="${o.i}">${o.tag}　${o.alert} ↗</button>`)
     .join('') || '<p>暂无异常</p>'
 }</aside></div>`;
    }
    visual.innerHTML = `<div class="line"><h2>${title}</h2><small>${rule}　/　选择记录查看详情</small></div>${content}`;
    visual
      .querySelectorAll('[data-inspect]')
      .forEach((btn) => (btn.onclick = () => inspect(+btn.dataset.inspect)));
  }
  return view;
}
function addInbox() {
  const inbox = document.createElement('div');
  inbox.className = 'inbox';
  const threads = [
    ['周末试听', '周末有数据分析的试听课吗？错过了能看回放吗？学费怎么算？'],
    ['课程服务', '报名后如果时间不合适可以退费吗？'],
    ['证书咨询', '结课会发证书吗？能保证就业吗？'],
  ];
  inbox.innerHTML =
    '<small>咨询收件箱　/　模拟</small>' +
    threads
      .map(
        ([title, t], i) =>
          `<button data-thread="${i}" aria-pressed="${i === 0}"><b>${title}</b><span>${t}</span></button>`,
      )
      .join('');
  app.querySelector('.split').prepend(inbox);
  inbox.querySelectorAll('button').forEach(
    (button) =>
      (button.onclick = () => {
        inbox
          .querySelectorAll('button')
          .forEach((b) => b.setAttribute('aria-pressed', b === button));
        $('question').value = threads[button.dataset.thread][1];
        $('sort').click();
      }),
  );
}
function courseArt(i) {
  const seq = (n, fn) => Array.from({ length: n }, (_, j) => fn(j)).join('');
  const shapes = [
    () =>
      seq(
        32,
        (j) =>
          `<path d="M ${168 + j * 9} 205 v-${8 + Math.pow(j / 32, 2) * 193 + Math.sin(j * 0.5) * 20}" stroke="#81dafa" stroke-width="6" opacity="${0.12 + j * 0.02}"/>`,
      ),
    () =>
      seq(
        52,
        (j) =>
          `<path d="M${154 + j * 5} 108 v${-8 - (Math.sin(j * 0.27) + 1) * 32} M${154 + j * 5} 114 v${8 + (Math.sin(j * 0.27) + 1) * 32}" stroke="#8deed0" stroke-width="2.4" opacity="${0.12 + j * 0.014}"/>`,
      ),
    () =>
      seq(
        16,
        (j) => `<path d="M${j * 26} 0v216 M0 ${j * 26}h400" stroke="#dba9e8" opacity=".13"/>`,
      ) +
      seq(
        18,
        (j) =>
          `<path d="M160 218 Q${335 + j * 6} ${180 - j * 6} 380 -15" fill="none" stroke="#eec1ff" opacity=".56"/>`,
      ),
  ];
  return `<svg viewBox="0 0 400 216" aria-hidden="true" preserveAspectRatio="none">${shapes[i]()}</svg>`;
}
