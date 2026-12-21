// A single classroom case can be shown from four perspectives without inventing business outcomes.
const Care = (() => {
  function rows(i, db) {
    return db.people.flatMap((learner, p) => {
      if (i && !learner.vip) return [];
      const state = Journey.read(p, i),
        work = db.work[p + '-' + i];
      const s = Study.progress(state.events, work);
      return [
        {
          ...s,
          p,
          name: learner.name,
          attempts: state.events.filter((e) => ['quiz', 'drill'].includes(e.kind)).length,
          coverage: state.videos.sample ? Mentor.pct(state.videos.sample) + '%' : '未观看',
          submitted: work?.status || '未提交',
        },
      ];
    });
  }
  function mount(i, db, select) {
    const host = document.createElement('section');
    host.className = 'nbCard careList';
    app.append(host);
    function paint() {
      const students = rows(i, db),
        wrong = students.filter((x) => x.code === 'wrong');
      host.innerHTML = `<div class="nbLine"><h2>${courses[i].topic}</h2><a href="#notes/${i}/teacher">审阅讲义 →</a></div>
 <div class="careStats">${[
   ['待巩固', wrong.length],
   ['已布置，待复练', students.filter((x) => x.code === 'sent').length],
   ['复练通过', students.filter((x) => x.code === 'done').length],
   ['待批作业', students.filter((x) => x.code === 'review').length],
 ]
   .map(([label, n]) => `<div>${label}<strong>${n}</strong></div>`)
   .join('')}</div>
 <p class="nbInfo">依据最近的随堂测验、练习与作业状态。仅在本浏览器演示，个人笔记和标记只在学员视角可见。</p>
 <div class="tableScroll"><table><thead><tr><th>学员</th><th>录播覆盖</th><th>作答次数</th><th>学情</th><th>跟进依据</th><th>下一步</th></tr></thead>
 <tbody>${students.map((s) => `<tr><td>${esc(s.name)}</td><td>${s.coverage}</td><td>${s.attempts}</td><td><em class="st-${s.code}">${s.label}</em></td><td>${s.code === 'wrong' ? esc(Mentor.units[i][s.chapter][0]) + ' · ' : ''}${esc(s.reason)}</td><td>${s.code === 'review' ? '<a href="#review">去批改 →</a>' : s.code === 'wrong' ? `<button data-assign="${s.p}" class="btn">布置复练</button>` : `<button data-see="${s.p}">体验学员端</button>`}</td></tr>`).join('')}</tbody></table></div>
 ${students.length ? '' : '<p>请在学员管理中选择演示会员。</p>'}
 <div id="assignment" role="status"></div><div class="nbLine"><a href="#pilot/drill">定制跟进试点方案 →</a></div>`;
      host
        .querySelectorAll('[data-see]')
        .forEach((b) => (b.onclick = () => select(+b.dataset.see)));
      host.querySelectorAll('[data-assign]').forEach(
        (b) =>
          (b.onclick = () => {
            const person = +b.dataset.assign,
              s = students.find((x) => x.p === person);
            const chapter = s.chapter;
            $('assignment').innerHTML =
              `<div class="nbLine"><h3>给${esc(s.name)}的复练</h3><a href="#learn/${i}/${chapter}">回看讲解 · ${Journey.time(Mentor.chapters[chapter])}</a></div>
 <label>老师提示<input id="planText" maxlength="120" value="${esc('回看「' + Mentor.units[i][chapter][0] + '」，再换一道题验证。')}"></label>
 <div class="tools"><button class="btn" id="assignConfirm">确认布置到学员端</button><button id="skipPlan">取消</button></div>`;
            $('skipPlan').onclick = () => {
              $('assignment').textContent = '';
            };
            $('assignConfirm').onclick = () => {
              const value = $('planText').value.trim();
              if (!value) return note('请填写复练提示。');
              const fresh = rows(i, db).find((x) => x.p === person);
              if (
                !fresh ||
                fresh.code !== 'wrong' ||
                fresh.chapter !== chapter ||
                fresh.attempts !== s.attempts
              ) {
                paint();
                return note('作答有更新，请重新核对。');
              }
              Journey.log(person, i, 'plan', {
                value,
                from: Journey.read(person, i).events.find((e) => ['quiz', 'drill'].includes(e.kind))
                  ?.value,
                chapter,
                id: crypto.getRandomValues(new Uint32Array(2)).join('-'),
              });
              paint();
              $('assignment').innerHTML =
                `<div class="nbLine"><b>复练已布置 · ${esc(s.name)}</b><button class="btn" id="seePlan">进入学员端 →</button></div>`;
              $('seePlan').onclick = () => select(person);
            };
            $('assignment').scrollIntoView({ block: 'nearest' });
          }),
      );
    }
    paint();
    function sync(e) {
      if (e.key?.startsWith('xw-progress-v1-') && !$('planText')) paint();
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }
  return { mount };
})();
