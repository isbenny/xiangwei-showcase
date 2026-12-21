// Only explicit public facts enter this renderer. No access to class logs, notes or member records.
const Geo = (() => {
  const example = {
    provider: '向唯课堂',
    title: '校园花圃里的周长与面积',
    audience: '正在学习长方形周长和面积、容易混淆米与平方米的小学生。',
    lesson:
      '用长 6 米、宽 4 米的花圃讲清两件事。沿边走一圈需要 20 米围栏，铺满草皮需要 24 平方米。',
    practice: '先选围栏的长度，再看每个选项对应的讲评。换一个长方形，独立计算并核对答案。',
    access: '打开网页即可免费体验花圃示范课，无需登录。',
    extraQ: '',
    extraA: '',
    url: 'https://isbenny.github.io/xiangwei-showcase/classroom.html#tour',
  };
  const fields = [
    ['audience', '适合谁学？', '适合|年级|基础|孩子|人群|对象|年龄|谁学'],
    ['lesson', '这节课能学到什么？', '内容|学什么|围栏|周长|面积|公式|难点|知识点|讲解|学到'],
    [
      'practice',
      '学完如何检验是否听懂了？',
      '练习|作业|互动|答题|讲评|测试|巩固|检验|听懂|反馈|复练',
    ],
    ['access', '怎样参加试听？', '试听|体验|登录|报名|免费|参加|入口|试学|上课'],
  ];
  const html = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  function clean(d) {
    return Object.fromEntries(Object.keys(example).map((k) => [k, String(d[k] ?? '').trim()]));
  }
  function valid(d) {
    if (
      Object.values(d).some((v) =>
        /tencentclass\.net\/[^\s]*(?:class|login)\.html|#experience\/join\/|#student\/\d+-\d+-\d+/i.test(
          v,
        ),
      )
    )
      return '请移除入课邀请，改用公开的试听页。';
    if (!d.provider || !d.title) return '请补充机构和课名。';
    const missing = fields.find(([k]) => !d[k]);
    if (missing) return '缺少公开回答 · ' + missing[1];
    if (!!d.extraQ !== !!d.extraA) return '请同时填写补充问题与已确认的答案。';
    try {
      const u = new URL(d.url);
      if (
        u.protocol !== 'https:' ||
        u.username ||
        u.password ||
        /\/(?:class|login)\.html/i.test(u.pathname) ||
        /token|userid|classid|signature|password/i.test(u.search + u.hash)
      )
        throw Error();
    } catch {
      return '请用公开的 HTTPS 试听地址，不能使用私人入课链接。';
    }
    return '';
  }
  function rows(d) {
    const values = fields.map(([k, q]) => [q, d[k]]);
    if (d.extraQ && d.extraA) values.push([d.extraQ, d.extraA]);
    return values.filter(([, a]) => a);
  }
  const simplify = (q) => q.replace(/[\s?？。！!，,]/g, '').toLowerCase();
  function find(d, query) {
    const q = simplify(query);
    const match = rows(d).find(([title]) => simplify(title) === q);
    if (match) return match;
    if (
      !q ||
      /价格|多少钱|报名费|收费|费用|优惠|学费|老师|师资|证书|退费|时间|几点|电话|名额|地址|多久|课时|微信|收费|优惠|有效期/.test(
        q,
      )
    )
      return null;
    const f = [2, 3, 0, 1].map((i) => fields[i]).find(([, title, re]) => new RegExp(re).test(q));
    return f && d[f[0]] ? [f[1], d[f[0]]] : null;
  }
  // Compare whole URL origins and paths; fragments may identify individual answers.
  function citations(d, source, answer) {
    let url;
    try {
      url = new URL(source);
    } catch {
      return null;
    }
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      !d.provider ||
      !answer.trim()
    )
      return null;
    const urls = answer.match(/https?:\/\/[^\s<>"'，。；？！、（）【】\]\)]+/gi) || [];
    const cited = urls.some((value) => {
      try {
        const u = new URL(value.replace(/[.,;]+$/, ''));
        return u.origin === url.origin && u.pathname === url.pathname && !u.username && !u.password;
      } catch {
        return false;
      }
    });
    return { mentioned: answer.includes(d.provider), cited };
  }
  function render(d) {
    const err = valid(d);
    if (err) throw Error(err);
    const faq = rows(d);
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Course',
          name: d.title,
          description: d.lesson,
          provider: { '@type': 'Organization', name: d.provider },
          url: d.url,
        },
        {
          '@type': 'FAQPage',
          mainEntity: faq.map(([name, text]) => ({
            '@type': 'Question',
            name,
            acceptedAnswer: { '@type': 'Answer', text },
          })),
        },
      ],
    };
    return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${html(d.title)} · ${html(d.provider)}｜课程问答与试听</title><meta name="description" content="${html(d.lesson)}">
<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}<\/script>
<style>body{background:#f4f7fd;color:#12254b;font:16px/1.85 system-ui,sans-serif;margin:0;overflow-wrap:anywhere}main{max-width:760px;padding:clamp(18px,4vw,44px);margin:auto}header{padding:30px 0}header span{color:#255ec8;font-weight:600}h1{line-height:1.3;font-size:clamp(29px,5vw,42px);margin:14px 0}h2{font-size:19px;margin:0}p{margin:8px 0;color:#405573}article{border:1px solid #dce5f5;border-radius:16px;background:white;padding:4px 6%}section{padding:22px 0}section+section{border-top:1px solid #e7ebf2}a{display:inline-block;color:white;text-decoration:none;background:#205bcc;padding:10px 24px;border-radius:9px;margin-top:18px}footer{margin-top:16px;color:#546581;font-size:14px}</style></head>
<body><main><header><span>${html(d.provider)}　/　公开课程</span><h1>${html(d.title)}</h1><p>${html(d.lesson)}</p><a rel="noreferrer" href="${html(d.url)}">进入试听 →</a></header>
<article>${faq.map(([q, a], i) => `<section id="q${i + 1}"><h2>${html(q)}</h2><p>${html(a)}</p></section>`).join('\n')}</article>
<footer>课程信息来源　${html(d.provider)} · ${html(d.title)}</footer></main></body></html>`;
  }
  function view() {
    let draft = { ...example };
    const key = 'xw-public-geo-16';
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved) draft = clean(saved);
    } catch {}
    const sample = 'https://isbenny.github.io/xiangwei-showcase/garden.html';
    const input = (k, label, area = false) =>
      `<label>${label}${area ? `<textarea rows="2" maxlength="320" name="${k}">${html(draft[k])}</textarea>` : `<input name="${k}" maxlength="${k === 'url' ? 512 : 68}" value="${html(draft[k])}">`}</label>`;
    app.innerHTML = `<div class="geoDesk"><div class="campTitle"><div><h1>GEO 招生</h1><p>把一节公开课整理成家长能找到、能核对、能试听的问答页。</p></div>
    <div class="tools"><a class="campLink" href="#pilot/geo">招生试点方案</a><a class="campLink" href="${sample}" target="_blank" rel="noopener">查看公开样例 ↗</a><button id="geoExport" class="btn">导出课程网页 ↓</button></div></div>
    <div class="geoGrid"><form id="geoEditor" autocomplete="off"><div class="line"><h2>公开课程资料</h2><button type="button" id="geoSave">保存本机草稿</button></div><p>从花圃示范课开始，可替换成自有课程。只填写获准公开的内容。</p>
    <div class="geoPair">${input('provider', '机构或品牌') + input('title', '课程名称')}</div>
    ${fields.map(([k, q]) => input(k, q, true)).join('')}
    ${input('url', '公开试听地址 · HTTPS')}
    <details id="geoExtra"><summary>补充一条真实咨询</summary>${input('extraQ', '咨询问题') + input('extraA', '已核对的回答', true)}</details>
    </form><div class="geoRight">
    <section class="geoProbe"><h2>家长会怎样问？</h2><form id="geoAsk"><input required maxlength="68" id="geoQuery" aria-label="家长的问题" value="孩子听完怎么知道自己学会了，有练习吗？"><button>查回答</button></form>
    <div class="tools"><button data-q="适合什么年级？">适合谁</button><button data-q="能免费试听吗？">试听方式</button><button data-q="正式课程如何收费？">费用</button></div>
    <div id="geoResult" aria-live="polite"></div><small>本地关键词匹配，仅检查内容覆盖。实际收录和 AI 引用待验证。</small></section>
    <section class="geoPreview"><div class="line"><h2>网页预览</h2><span id="geoCount"></span></div><div id="geoBody"></div>
    <div id="geoStatus" role="status"></div></section>
    <details class="geoVerify"><summary>发布后，核对 AI 回答中的引用</summary>
    <p>粘贴一次公开搜索的答复和来源列表，检查机构名和课程页链接。仅在当前页比对，不保存原文。</p>
    <form id="geoVerify"><label>已发布的课程页地址<input required type="url" id="geoPage" value="${sample}"></label>
    <label>公开回答与来源<textarea id="geoAnswer" required rows="4" maxlength="12000" placeholder="请先去除个人信息，再粘贴含来源网址的文本"></textarea></label>
    <button>核对本次引用</button><div role="status" id="citeStatus"></div></form></details>
    </div></div></div>`;
    const form = $('geoEditor'),
      query = $('geoQuery');
    const read = () => clean(Object.fromEntries(new FormData(form)));
    const verify = $('geoVerify');
    if (draft.title !== example.title || draft.provider !== example.provider)
      $('geoPage').value = '';
    verify.oninput = () => ($('citeStatus').textContent = '');
    verify.onsubmit = (e) => {
      e.preventDefault();
      const r = citations(read(), $('geoPage').value, $('geoAnswer').value);
      $('citeStatus').textContent = r
        ? '机构全名' +
          (r.mentioned ? '已出现' : '未出现') +
          '　·　课程链接' +
          (r.cited ? '已出现' : '未出现') +
          '。请对照原答复核实引用内容。'
        : '请核对品牌、答复及不带参数的 HTTPS 课程页地址。';
    };
    function ask() {
      const a = find(read(), query.value);
      $('geoResult').innerHTML = a
        ? `<strong>资料命中 · ${html(a[0])}</strong><p>${html(a[1])}</p>`
        : `<p>暂无匹配的公开回答。请向教务核对后补充。</p><button id="addQuestion">补充这条问答</button>`;
      if ($('addQuestion'))
        $('addQuestion').onclick = () => {
          const extra = form.elements.extraQ;
          $('geoExtra').open = true;
          if (!extra.value && !form.elements.extraA.value) extra.value = query.value;
          else if (extra.value !== query.value) {
            note('已有补充问答，请先核对原内容。');
            extra.focus();
            return;
          }
          form.elements.extraA.focus();
          update();
        };
    }
    function update() {
      const d = read(),
        err = valid(d);
      $('geoStatus').textContent =
        err || '可导出 HTML，包含课程与问答结构化数据。请审核后自行发布。';
      $('geoExport').disabled = !!err;
      $('geoCount').textContent = rows(d).length + ' 条问答';
      $('geoBody').innerHTML =
        `<div class="geoCover"><small>${html(d.provider)}</small><h3>${html(d.title)}</h3><p>${html(d.lesson)}</p>${err ? '' : `<a href="${html(d.url)}" target="_blank" rel="noopener noreferrer">进入试听 ↗</a>`}</div>` +
        rows(d)
          .map(([q, a]) => `<details><summary>${html(q)}</summary><p>${html(a)}</p></details>`)
          .join('');
      ask();
    }
    form.oninput = (e) => {
      if (['provider', 'title'].includes(e.target.name) && $('geoPage').value === sample)
        $('geoPage').value = '';
      $('citeStatus').textContent = '';
      update();
    };
    form.onsubmit = (e) => e.preventDefault();
    $('geoAsk').onsubmit = (e) => {
      e.preventDefault();
      ask();
    };
    app.querySelectorAll('[data-q]').forEach(
      (b) =>
        (b.onclick = () => {
          query.value = b.dataset.q;
          ask();
        }),
    );
    $('geoSave').onclick = () => {
      if (valid(read())) return note(valid(read()));
      try {
        localStorage.setItem(key, JSON.stringify(read()));
        note('草稿已保存到本机');
      } catch {
        note('浏览器存储不可用，请先导出网页。');
      }
    };
    $('geoExport').onclick = () => {
      const d = read();
      if (valid(d)) return note(valid(d));
      download('course-faq.html', render(d));
    };
    update();
  }
  return { view, example, clean, valid, rows, find, render, citations };
})();
if (typeof module !== 'undefined') module.exports = Geo;
