// One square in the drawing always represents one square metre.
const Tour = (() => {
  const steps = ['看讲解', '随堂答题', '老师讲评', '换题复练'];
  const cases = [
    [
      '还差另外两条边',
      '只加了一条长和一条宽。沿着围栏再走两条边，才能回到起点。',
      '从左上角出发，走完一条长和一条宽后，回到起点了吗？',
      '用两根长绳、两根短绳摆一个长方形。一共用了几根绳子？',
    ],
    [
      '四条边都算到了',
      '两条长、两条宽相加，得到一圈围栏的长度。换一组尺寸，再检验一次。',
      '换一个长方形，先想想长和宽分别出现几次，再列式。',
      '试试两种算法。先把四条边依次相加，再把长与宽的和乘二。',
    ],
    [
      '把面积当成了周长',
      '长乘宽得到的是花圃占地的大小。围栏沿着外边走，应该把四条边相加。',
      '用手指沿着金色边线走一圈。你数的是里面的格子，还是外面的四条边？',
      '想象把围栏拆下来拉成一条直线。哪些边需要接在一起？',
    ],
  ];
  function result(first, retries) {
    return {
      ok: first === 1,
      done: retries.at(-1) === 1,
      tries: retries.length,
      feedback: cases[first],
    };
  }
  function diagram(cols, rows, mode) {
    const s = Math.min(376 / cols, 235 / rows),
      w = s * cols,
      h = s * rows,
      x = (548 - w) / 2 - 3,
      y = (344 - h) / 2 + 14;
    const area = mode === 'area';
    const buds = ['#ffbb4e', '#fff9da', '#ff8776', '#e7b1ff', '#ffcf6a'];
    const flower = (a, b, k, r) =>
      `<g transform="translate(${a} ${b}) rotate(${k * 41}) scale(${r})"><use href="#petals" fill="${buds[k % buds.length]}"/><circle r="2.7" fill="#d88135"/></g>`;
    const tiles = Array.from({ length: cols * rows }, (_, j) => {
      const i = j % cols,
        row = Math.floor(j / cols),
        seed = j * 43 + row * 7 + i * 13;
      return `<g transform="translate(${i * s} ${row * s}) scale(${s / 60})">
 <rect width="60" height="60" fill="${['#21846f', '#20816b', '#248d76', '#258970'][(i + row * 3) % 4]}"/>
 <g opacity="${area ? 0.18 : 1}"><use href="#sprig" transform="rotate(${(seed % 4) * 90} 30 30)"/>
 ${flower(14 + (seed % 11), 14 + ((j * 3) % 13), seed, 1.05)}${flower(38 + (seed % 9), 28 + (seed % 15), seed + 3, 0.84)}
 ${j % 3 === 0 ? flower(17, 44, seed + 6, 0.62) : ''}</g>
 ${area ? `<g class="tileIn" style="animation-delay:${j * 26}ms"><rect x="1" y="1" width="58" height="58" fill="#34bca2" fill-opacity=".15" stroke="#a8f3da" stroke-width="1.8"/><text x="30" y="37" fill="white" font-size="19">${j + 1}</text></g>` : ''}</g>`;
    }).join('');
    const posts = Array.from({ length: 2 * (cols + rows) }, (_, j) => {
      const u = j % (cols + rows);
      const a = u < cols ? u * s : w,
        b = u < cols ? 0 : (u - cols) * s;
      return `<circle cx="${j < cols + rows ? a : w - a}" cy="${j < cols + rows ? b : h - b}" r="4.1" fill="#ffe3a3" stroke="#b37229" stroke-width="1.5"/>`;
    }).join('');
    return `<svg viewBox="0 0 548 344" class="gardenPicture" role="img" aria-label="长 ${cols} 米宽 ${rows} 米的长方形，${area ? '铺满 ' + cols * rows + ' 个一平方米的方格' : '金色围栏沿四条边围一圈'}" text-anchor="middle">
 <defs>
 <g id="petals">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-4.8" rx="3.1" ry="4.1" transform="rotate(${a})"/>`).join('')}</g>
 <g id="sprig">${Array.from({ length: 15 }, (_, i) => `<path transform="translate(${8 + ((i * 13) % 47)} ${8 + ((i * 7) % 45)}) rotate(${i * 47})" d="M-8 0 Q-3 -9 8 0 Q0 9 -8 0Z" fill="${['#165d55', '#48ad79', '#65ba76', '#127566'][i % 4]}"/>`).join('')}</g>
 </defs>
 <g transform="translate(${x} ${y})">
 <path d="M0 -18v-12m0 6H${w}m0 -6v12 M-18 0h-12m6 0V${h}m6 0h-12" fill="none" stroke="#9ebbea" stroke-width="1.4"/>
 <g fill="#f8fbff" font-size="17" font-weight="600"><text x="${w / 2}" y="-35">${cols} 米</text><text x="-50" y="${h / 2 + 6}">${rows} 米</text></g>
 <rect x="-5" y="4" width="${w + 10}" height="${h + 8}" rx="5" fill="#081d32" opacity=".7"/>
 ${tiles}
 <g opacity="${area ? 0.35 : 1}"><rect width="${w}" height="${h}" fill="none" stroke="#e7a84b" stroke-width="7"/>
 <rect width="${w}" height="${h}" class="fenceTrail" fill="none" stroke="#fff2c3" stroke-width="4" pathLength="100" stroke-dasharray="100" />${posts}</g>
 </g></svg>`;
  }
  function mount(p, name) {
    let step = 0,
      first,
      tries = [],
      hint = '',
      mode = 'edge',
      task = '',
      controller;
    const c = courses[0],
      second = Notebook.practice(0);
    const next = (text) =>
      `<button class="tourGo" id="tourNext">${text} <span aria-hidden="true">→</span></button>`;
    app.innerHTML = `<div class="tourTop"><a href="#education" class="tourBrand"><img width="32" height="32" src="mark.svg" alt="">向唯课堂</a>
 <nav aria-label="向唯课堂"><a href="#education">三端总览</a><a href="#tour" aria-current="page">互动示范课</a><a href="#architecture">系统架构</a></nav>
 <a class="tourExit" href="#projects">返回案例中心 ↗</a></div>
 <section class="tourMain"><div class="tourTitle"><div><p>小学数学　/　互动示范课</p><h1>${c.topic}</h1></div><ol id="tourSteps"></ol></div>
 <div class="tourLesson"><div class="gardenBoard" id="garden"></div>
 <section class="tourSheet" id="tourSheet" aria-live="polite"></section></div>
 <div class="tourFoot"><span>湖南向唯科技有限公司</span><a href="#live/0">进入直播教室　↗</a></div></section>`;
    const sheet = $('tourSheet');
    function garden() {
      const retry = step >= 3;
      const [cols, rows] = retry ? [8, 3] : [6, 4];
      const switchable = step === 0 || step === 2;
      $('garden').innerHTML =
        `<div class="gardenTitle"><span>${retry ? '练习 · 新草坪' : '例题 · 校园花圃'}</span>
 ${switchable ? `<div><button data-mode="edge" aria-pressed="${mode === 'edge'}">围一圈</button><button data-mode="area" aria-pressed="${mode === 'area'}">铺一面</button></div>` : '<small>单位　米</small>'}</div>
 ${diagram(cols, rows, mode)}
 <div class="gardenLine">${step === 1 || step === 3 ? '沿四条边走一圈，一共多长？' : step === 0 && mode === 'edge' ? '周长　沿四条边走一圈，单位是米' : mode === 'area' ? '面积　 6 × 4 ＝ 24 平方米' : retry ? '周长　（8 ＋ 3）× 2 ＝ 22 米' : '周长　（6 ＋ 4）× 2 ＝ 20 米'}</div>`;
      $('garden')
        .querySelectorAll('[data-mode]')
        .forEach(
          (b) =>
            (b.onclick = () => {
              mode = b.dataset.mode;
              garden();
              $('garden')
                .querySelector('[data-mode=' + mode + ']')
                .focus({ preventScroll: true });
            }),
        );
    }
    const role = (label) => `<div class="tourRole">${label}</div>`;
    function choose(question, options) {
      return `<h2 tabindex="-1">${question}</h2><div class="tourAnswers">${options.map((option, k) => `<button data-answer="${k}"><span>${['A', 'B', 'C'][k]}</span>${option}</button>`).join('')}</div>`;
    }
    function advance(n) {
      step = n;
      mode = 'edge';
      paint(true);
    }
    function paint(focus = false) {
      controller?.abort();
      const { ok, feedback, done } = result(first, tries);
      $('tourSteps').innerHTML = steps
        .map(
          (label, k) =>
            `<li class="${k < step ? 'passed' : ''}" ${k === step ? 'aria-current="step"' : ''}><span>${k < step ? '✓' : k + 1}</span>${label}</li>`,
        )
        .join('');
      garden();
      if (step === 0) {
        sheet.innerHTML =
          role('学员视角') +
          `<h2 tabindex="-1">围栏和草坪，<br>量法一样吗？</h2>
 <p>装围栏要量四条边，铺草坪要算里面有多大。切换图上的「围一圈」和「铺一面」，看一看区别。</p>
 ${next('做一道随堂题')}<div class="tourMinor"><a href="#notes/0">查看课堂笔记</a><a href="#learn/0/0">看 21 秒微课</a></div>`;
        $('tourNext').onclick = () => advance(1);
      } else if (step === 1) {
        sheet.innerHTML =
          role('学员答题') +
          choose(c.question, c.options) +
          `<p class="tourCaption">选一个答案，看看老师会怎样讲评。</p>`;
      } else if (step === 2) {
        sheet.innerHTML =
          role('老师讲评　·　' + esc(name) + ' 选择了 ' + c.options[first]) +
          `<h2 tabindex="-1">${feedback[0]}</h2>
 <p>${feedback[1]}</p>
 <div class="tipField"><label for="teacherTip">给学员的提示</label><button id="changeTip">${window.localNotebook ? 'AI 改写提示' : '换个说法'}</button></div>
 <textarea id="teacherTip" aria-label="给学员的提示" rows="3" maxlength="120">${esc(hint)}</textarea><small id="tipStatus">可修改，确认后发到本机学员端。</small>
 ${next('布置复练，切回学员端')}`;
        const field = $('teacherTip'),
          change = $('changeTip'),
          status = $('tipStatus');
        let alternate = feedback[3];
        change.onclick = async () => {
          if (!window.localNotebook) {
            [field.value, alternate] = [alternate, field.value.trim() || feedback[2]];
            status.textContent = '这是备选讲法，再点一次可切回。';
            return;
          }
          controller = new AbortController();
          const signal = controller.signal,
            before = field.value;
          change.disabled = true;
          status.textContent = '本机千问正在改写。可随时用当前提示继续。';
          try {
            const [item] = await Study.ai(
              [feedback[1], before.trim() || feedback[2]],
              '',
              signal,
              'hint',
            );
            if (signal.aborted) return;
            if (!item?.body) throw Error('empty');
            if (field.value === before) {
              field.value = item.body;
              status.textContent = '千问建议，请老师核对后再发放。';
            } else status.textContent = '已保留手动修改。';
          } catch {
            if (!signal.aborted) {
              if (field.value === before && before === feedback[2]) {
                field.value = feedback[3];
                status.textContent = '本次使用备选讲法，请核对。';
              } else status.textContent = '暂时无法改写，已保留原提示。';
            }
          } finally {
            change.disabled = false;
          }
        };
        $('tourNext').onclick = () => {
          hint = field.value.trim();
          if (!hint) {
            field.focus();
            status.textContent = '请先写一句复练提示。';
            return;
          }
          task = crypto.getRandomValues(new Uint32Array(2)).join('-');
          Journey.log(p, 0, 'plan', {
            value: hint,
            chapter: Mentor.shifts[0][first],
            id: task,
            question: 1,
            from: c.options[first],
          });
          advance(3);
        };
      } else if (step === 3) {
        sheet.innerHTML =
          role('学员复练') +
          `<blockquote><strong>老师提示</strong>${esc(hint)}</blockquote>` +
          choose(second.save, second.options) +
          `<small id="tryHint" role="status"></small>`;
      } else if (done) {
        sheet.innerHTML =
          role('复练结果　·　' + esc(name)) +
          `<h2 tabindex="-1">${ok ? '换了尺寸，也答对了' : '这次算对了周长'}</h2>
 <dl class="tourResult"><div><dt>首次作答</dt><dd>${c.options[first]} · ${ok ? '正确' : '需订正'}</dd></div>
 <div><dt>复练${tries.length > 1 ? ' ' + tries.length + ' 次' : ''}</dt><dd>22 米 · 正确</dd></div></dl>
 <p>作答和老师提示已记入学习记录。下一步，可以让学员独立算一算草坪面积。</p>
 <a href="#care/0" class="tourGo">查看学情跟进 <span aria-hidden="true">→</span></a>
 <div class="tourMinor"><button id="tourRestart">再体验一次</button><a href="#pilot/drill">定制试点方案</a></div>`;
        $('tourRestart').onclick = () => {
          first = undefined;
          tries = [];
          task = '';
          hint = '';
          advance(0);
        };
      }
      sheet.querySelectorAll('[data-answer]').forEach(
        (b) =>
          (b.onclick = () => {
            const choice = +b.dataset.answer;
            if (step === 1) {
              first = choice;
              hint = cases[first][2];
              Journey.attempt(p, 0, 'quiz', choice, c.options, c.answer, cases[first][1]);
              advance(2);
            } else if (step === 3) {
              const right = choice === second.answer;
              tries.push(choice);
              Journey.log(p, 0, 'drill', {
                value: second.options[choice],
                chapter: Mentor.drillChapters[0][choice],
                ok: right,
                reason: second.solution,
                task,
                question: 1,
              });
              if (right) advance(4);
              else {
                b.disabled = true;
                b.classList.add('tryAgain');
                $('tryHint').textContent =
                  choice === 0
                    ? '长乘宽算出的是面积。试着沿四条边相加。'
                    : '你算出了一条长和一条宽，再补上对面的两条边。';
              }
            }
          }),
      );
      if (focus) {
        sheet.querySelector('h2').focus({ preventScroll: true });
        if (matchMedia('(max-width:760px)').matches) sheet.scrollIntoView({ block: 'nearest' });
      }
    }
    paint();
    return () => controller?.abort();
  }
  return { mount, result, diagram };
})();
if (typeof module !== 'undefined') module.exports = Tour;
