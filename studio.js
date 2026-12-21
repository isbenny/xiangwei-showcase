// The type layer is drawn separately from the photographic plate.
function kineticType(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let freeze = reduced.matches,
    frame,
    last = -1000,
    inside = true,
    clock = 0,
    x = 0,
    y = 0;
  const host = canvas.parentElement,
    toggle = $('pauseMotion');
  const glyphs = ' .:∙+≡─✳×2XW2=◦01/*+';
  function draw(t) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      d = Math.min(devicePixelRatio, 2);
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const cell = Math.max(8, Math.min(18, w / 93)),
      cy = h * (w < 680 ? 0.245 : 0.3),
      cx = w * (w < 680 ? 0.63 : 0.51);
    ctx.font = cell + 'px Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    for (let i = -18; i <= 18; i++)
      for (let j = -12; j < 13; j++) {
        const u = i / 10 - x,
          v = j / 8 - y;
        const wave =
          Math.sin(u * 5 + t * 0.88 + Math.sin(v * 2.8 + t * 0.4)) * 0.13 +
          Math.sin(7 * v - u * 1.7 - t) * 0.1;
        const power =
          1 - Math.hypot(u * 1.05, (v + Math.cos(u * 2 + t * 0.6) * 0.14) * 0.95) + wave;
        if (power <= 0) continue;
        const r = Math.sin(i * 13 + j * 39 + Math.floor(t * 2 + Math.sin(j) * 3) * 0.13);
        ctx.globalAlpha = Math.min(0.93, Math.max(0, power * 1.55 + r * 0.21));
        ctx.fillStyle = r < -0.7 ? '#b5efff' : '#fffadc';
        ctx.fillText(
          glyphs[Math.floor((1 + Math.sin(i * 0.65 + j * 0.44 + t * 0.9 + wave * 11)) * 9.7)],
          cx + i * cell,
          cy + cell * j,
        );
      }
    ctx.globalAlpha = 1;
  }
  function animate(ts) {
    if (freeze || !inside || document.hidden) return;
    if (ts - last >= 65) {
      clock += Math.min(ts - last, 90) / 1000;
      last = ts;
      draw(clock);
    }
    frame = requestAnimationFrame(animate);
  }
  function run() {
    cancelAnimationFrame(frame);
    draw(clock);
    toggle.setAttribute('aria-label', freeze ? '播放动效' : '暂停动效');
    toggle.textContent = freeze ? '▶' : 'Ⅱ';
    host.classList.toggle('paused', freeze);
    animate(performance.now());
  }
  const intersect = new IntersectionObserver(([a]) => {
    inside = a.isIntersecting;
    run();
  });
  intersect.observe(host);
  const onSize = () => draw(clock);
  window.addEventListener('resize', onSize);
  document.addEventListener('visibilitychange', run);
  host.onpointermove = (e) => {
    const rect = host.getBoundingClientRect();
    x = (e.clientX / rect.width - 0.5) * 0.28;
    y = ((e.clientY - rect.top) / rect.height - 0.5) * 0.24;
  };
  toggle.onclick = () => {
    freeze = !freeze;
    run();
  };
  run();
  return () => {
    intersect.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', onSize);
    document.removeEventListener('visibilitychange', run);
  };
}
const groupNames = {
  教育培训: 'EDUCATION',
  企业管理: 'OPERATIONS',
  电商运营: 'COMMERCE',
  'AI 应用': 'INTELLIGENCE',
};
const numbers = (i) => String(i).padStart(2, '0');
const keyProjects = [
  [
    'education',
    '向唯课堂',
    '在线教育',
    '教务排课、教师授课、学生上课。<br>直播结束，看看谁需要补课。',
    '体验三端协作',
  ],
  [
    'stock',
    '库存与补货',
    '供应链',
    '分仓核对每种商品的库存缺口。<br>一处多出的库存，能不能抵掉另一处的缺货？',
    '打开库存工作台',
  ],
  [
    'agent',
    '招生咨询助手',
    'AI 智能体',
    '一条咨询里，可能同时有试听、回放和退费。<br>提取原话，分派问题，交给课程顾问复核。',
    '试用咨询助手',
  ],
];
function gallery(agent) {
  const shortcuts = keyProjects
    .map(
      ([id, title, group], i) =>
        `<button data-focus="${i}" aria-pressed="false"><span>0${i + 1} <i>↗</i></span>${title}</button>`,
    )
    .join('');
  app.innerHTML = `<section class="cinema"><div class="plate"></div><canvas aria-hidden="true" id="typeLayer"></canvas><div class="guides"></div>
 <div class="scene"><div class="statement" id="statement"></div><div class="series" aria-label="精选项目">${shortcuts}</div></div>
 <div class="sceneBase"><div><button id="pauseMotion" aria-label="暂停动效"></button> XIANGWEI &nbsp;/&nbsp; PROJECTS</div><button id="browse">浏览全部 ${all.length} 个场景　↓</button><span>09 YRS　/　开发经验</span></div></section>
 <section class="catalog" id="projects"><div class="line heading"><div><small>PROJECT INDEX　 /　2026</small><h2>案例索引 <sup id="total"></sup></h2></div><div class="catalogQuery"><input type="search" id="query" aria-label="搜索案例" placeholder="搜索行业、产品或功能"><button id="clearIndex" hidden>重置筛选</button></div></div>
 <div id="filter">${['全部', ...Object.keys(groupNames)].map((c) => `<button data-kind="${c}">${c}</button>`).join('')}</div>
 <div id="grid"></div><p class="footnote">行业演示使用虚构数据。公开作品在新窗口打开。项目数按可演示的业务场景统计，9 年为开发者从业经验。</p></section>`;
  function feature(index) {
    const project = keyProjects[index > 0 ? index - 1 : 0];
    const [id, title, group, desc, cta] = project;
    $('statement').innerHTML =
      `<div class="reveal"><div class="eyebrow"><i></i>${index ? '精选项目　/　' + group : '湖南向唯科技有限公司'}</div>
 <h1>${index ? title : '企业软件<br>与 <em>AI</em> 智能体'}</h1><p>${index ? desc : '软件定制开发　/　AI 应用与系统集成<br>从在线课堂到供应链，亲手试一遍。'}</p>
 <a href="#${id}">${index ? cta : '体验向唯课堂'}<span>↗</span></a>${index ? '<button id="overview">返回概览</button>' : ''}</div>`;
    if ($('overview')) $('overview').onclick = () => feature(0);
    app.querySelectorAll('[data-focus]').forEach((b) => {
      b.setAttribute('aria-pressed', Number(b.dataset.focus) + 1 === index);
      b.onclick = () => feature(+b.dataset.focus + 1);
    });
  }
  feature(0);
  const scroll = () =>
    $('projects').scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  $('browse').onclick = scroll;
  const indexKey = agent ? 'xw-index-agents' : 'xw-index';
  let prior;
  try {
    prior = JSON.parse(sessionStorage.getItem(indexKey));
  } catch {}
  let category = ['全部', ...Object.keys(groupNames)].includes(prior?.category)
      ? prior.category
      : agent
        ? 'AI 应用'
        : '全部',
    search = typeof prior?.search === 'string' ? prior.search : '';
  $('query').value = search;
  $('clearIndex').onclick = () => {
    search = '';
    category = '全部';
    $('query').value = '';
    render();
    $('query').focus();
  };
  function render() {
    const found = all.filter(
      (d) =>
        (category === '全部' || d[2] === category) &&
        d.slice(1, 4).join(' ').toLowerCase().includes(search.toLowerCase()),
    );
    $('clearIndex').hidden = !search && category === '全部';
    try {
      sessionStorage.setItem(indexKey, JSON.stringify({ category, search }));
    } catch {}
    $('total').textContent = numbers(found.length);
    $('filter')
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === category));
    $('grid').innerHTML =
      found
        .map(
          (
            d,
          ) => `<a class="projectLine" href="${link(d)}" ${ext(d) ? 'target="_blank" rel="noopener"' : ''}>
 <span class="serial">${numbers(all.indexOf(d) + 1)}</span><span class="sector">${d[2]}<small>${groupNames[d[2]]}</small></span><h3>${d[1]}</h3><p>${d[3]}</p><span class="visit">${ext(d) ? '公开作品' : '行业演示'}　<i>${ext(d) ? '↗' : '→'}</i></span></a>`,
        )
        .join('') ||
      '<p class="emptyIndex" role="status">没有匹配的案例。试试「课堂」「库存」，或重置筛选。</p>';
  }
  $('filter').onclick = (e) => {
    if (e.target.dataset.kind) {
      category = e.target.dataset.kind;
      render();
    }
  };
  $('query').oninput = (e) => {
    search = e.target.value.trim();
    render();
  };
  render();
  if (agent || location.hash === '#projects') $('projects').scrollIntoView();
  return kineticType($('typeLayer'));
}
