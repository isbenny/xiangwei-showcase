// One schedule per course template. Session attendance is separate from course-level homework.
const SchoolFlow = (() => {
  const key = (i) => 'xw-lesson-15-' + i;
  const cache = new Map();
  const day = (ms) => new Date(ms + 8 * 3600000).toISOString().slice(0, 10);
  const beijing = (ms) => new Date(ms + 8 * 3600000).toISOString().slice(0, 16);
  const ttl = 90000;
  function sample(i, now = Date.now()) {
    const offset = [0, 2, 1][i];
    const at = Date.parse(day(now + offset * 86400000) + 'T19:30:00+08:00');
    return {
      at,
      minutes: 45,
      teacher: ['林老师', '刘老师', '周老师'][i],
      phase: 'ready',
      revision: 0,
      history: [],
    };
  }
  function read(i) {
    try {
      return cache.get(i) || JSON.parse(localStorage.getItem(key(i))) || sample(i);
    } catch {
      return cache.get(i) || sample(i);
    }
  }
  function write(i, value) {
    try {
      localStorage.setItem(key(i), JSON.stringify(value));
      cache.delete(i);
    } catch {
      cache.set(i, value);
      if (typeof note === 'function') note('存储不可用，课表仅在本页有效。');
    }
    return value;
  }
  const access = (p, i) => !!p && (i === 0 || !!p.vip);
  const members = (people, i) => people.flatMap((p, n) => (access(p, i) ? [n] : []));
  const online = (v, now = Date.now()) => v.phase === 'live' && v.seen > 0 && now - v.seen < ttl;
  const state = (v, now = Date.now()) =>
    v.phase === 'live'
      ? online(v, now)
        ? '上课中'
        : '课堂中断'
      : v.phase === 'end'
        ? '已结课'
        : '待上课';
  const roster = (v, people, i) => v.seats ?? members(people, i);
  function metrics(v, people, i, work = {}) {
    const ids = roster(v, people, i);
    const rows = ids.map((p) => {
      const record = work[p + '-' + i],
        arrived = v.joined === p;
      return {
        p,
        arrived,
        makeup: v.makeups?.[p],
        eligible: access(people[p], i),
        work: record?.status || '未提交',
      };
    });
    return {
      rows,
      arrived: rows.filter((x) => x.arrived).length,
      recovered: rows.filter((x) => x.makeup?.done).length,
      waiting: rows.filter((x) => x.makeup && !x.makeup.done).length,
      submitted: rows.filter((x) => x.work !== '未提交').length,
      pending: rows.filter((x) => x.work === '待批改').length,
    };
  }
  function check(input, other, now = Date.now()) {
    if (!Number.isFinite(input.at) || input.at < now - 60000) return '请选一个尚未过去的上课时间。';
    if (
      ![30, 45, 60, 90].includes(input.minutes) ||
      !input.teacher?.trim() ||
      input.teacher.length > 18
    )
      return '请核对老师昵称和课时。';
    if (
      other.some(
        (v) =>
          v.phase !== 'end' &&
          v.teacher === input.teacher &&
          input.at < v.at + v.minutes * 60000 &&
          v.at < input.at + input.minutes * 60000,
      )
    )
      return '这位老师同一时间已有课，请更换老师或调整时间。';
    return '';
  }
  function plan(i, input, revision, now = Date.now()) {
    const v = read(i);
    if (v.revision !== revision) return '课表已有变更，请刷新后再试。';
    if (online(v, now)) return '请先结束当前课堂。';
    const error = check(input, [0, 1, 2].filter((n) => n !== i).map(read), now);
    if (error) return error;
    if (
      input.room &&
      (!/^[1-9]\d{8}$/.test(input.room.id) ||
        !input.room.title?.trim() ||
        input.room.title.length > 40 ||
        input.room.assistant?.length > 18 ||
        [0, 1, 2].some((n) => read(n).room?.id === input.room.id))
    )
      return '请核对课堂名称与编号。';
    const { history, ...prior } = v;
    delete prior.token;
    write(i, {
      teacher: input.teacher,
      ...(input.room ? { room: input.room } : {}),
      minutes: input.minutes,
      at: input.at,
      phase: 'ready',
      revision: v.revision + 1,
      history: v.phase === 'ready' ? history : [prior, ...history],
    });
    return '';
  }
  function start(i, person, token, people, now = Date.now(), expectedRoom) {
    const v = read(i);
    if (
      expectedRoom !== undefined &&
      (v.phase === 'ready' ? (v.room?.id ?? null) : null) !== expectedRoom
    )
      return '该课堂已更新，请从课表重新进入。';
    if (online(v, now)) return '本课已在另一个教师窗口开课。';
    if (!access(people[person], i)) return '请先为演示席位选择有听课权限的学员。';
    const { history, ...prior } = v;
    delete prior.token;
    write(i, {
      at: v.phase === 'ready' ? v.at : now,
      minutes: v.minutes,
      teacher: v.teacher,
      ...(v.phase === 'ready' && v.room ? { room: v.room } : {}),
      revision: v.revision + 1,
      history: v.phase === 'ready' ? history : [prior, ...history],
      phase: 'live',
      token,
      person,
      seats: members(people, i),
      started: now,
      seen: now,
    });
    return '';
  }
  function event(i, token, type, now = Date.now()) {
    const v = read(i);
    if (
      v.phase !== 'live' ||
      v.token !== token ||
      !['join', 'finish', 'pulse', 'leave'].includes(type)
    )
      return false;
    if (type === 'join') v.joined = v.person;
    else if (type === 'finish') {
      v.phase = 'end';
      v.ended = now;
      delete v.token;
    } else if (type === 'leave') {
      v.seen = 0;
      write(i, v);
      return true;
    }
    v.seen = now;
    write(i, v);
    return true;
  }
  function task(i, p) {
    const v = read(i);
    return [v, ...v.history].map((x) => x.makeups?.[p]).find((m) => m && !m.done);
  }
  function assign(i, p, people, revision, now = Date.now()) {
    const v = read(i);
    if (
      !Number.isInteger(p) ||
      v.phase !== 'end' ||
      v.revision !== revision ||
      !v.seats.includes(p) ||
      p === v.joined ||
      v.makeups?.[p] ||
      !access(people[p], i)
    )
      return false;
    v.makeups = { ...v.makeups, [p]: { sent: now } };
    write(i, v);
    return true;
  }
  // Count only new played ranges of the sample opened for this exact makeup task.
  function credit(i, p, sent, ranges, duration, now = Date.now()) {
    const v = read(i),
      m = [v, ...v.history].map((x) => x.makeups?.[p]).find((item) => item?.sent === sent);
    if (
      !sent ||
      m?.sent !== sent ||
      m.done ||
      !Number.isFinite(duration) ||
      duration <= 0 ||
      !ranges.length
    )
      return false;
    m.ranges = Mentor.mergeRanges([...(m.ranges || []), ...ranges]);
    const watched = m.ranges.reduce(
      (n, [a, b]) => n + Math.max(0, Math.min(duration, b) - Math.max(0, a)),
      0,
    );
    m.percent = Math.min(100, Math.floor((100 * watched) / duration));
    if (m.percent >= 95) m.done = now;
    write(i, v);
    return !!m.done;
  }
  return {
    sample,
    day,
    beijing,
    read,
    access,
    members,
    roster,
    metrics,
    state,
    online,
    check,
    plan,
    start,
    event,
    assign,
    task,
    credit,
  };
})();
if (typeof module !== 'undefined') module.exports = SchoolFlow;
