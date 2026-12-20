// Same-browser visual relay. Never captures the desktop, microphone or camera.
function mediaRoom({ student, send, live, enabled }) {
  const box = $('mediaBox'),
    img = $('frameImage'),
    label = $('streamState');
  let current = '',
    fps = 0;
  function stop() {
    if (!student && fps) send({ media: 'stop' });
    clearInterval(fps);
    fps = 0;
    box.hidden = true;
    img.removeAttribute('src');
    if (current) URL.revokeObjectURL(current);
    current = '';
    $('testStream').disabled = false;
  }
  function frame(blob) {
    if (current) URL.revokeObjectURL(current);
    current = URL.createObjectURL(blob);
    img.src = current;
    box.hidden = false;
    label.textContent = student ? '正在接收测试画面' : '测试画面 · 同浏览器传输';
  }
  $('stopStream').hidden = student;
  $('stopStream').onclick = stop;
  $('testStream').onclick = () => {
    if (!live() || student || fps) return;
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 210;
    const ctx = canvas.getContext('2d'),
      start = Date.now();
    let pending = false;
    $('testStream').disabled = true;
    fps = setInterval(() => {
      if (pending) return;
      const t = (Date.now() - start) / 1000;
      ctx.fillStyle = '#102a65';
      ctx.fillRect(0, 0, 480, 210);
      ctx.fillStyle = '#f2f7ff';
      ctx.font = 'bold 23px sans-serif';
      ctx.fillText('向唯课堂   /   实时测试图', 22, 40);
      ctx.fillStyle = '#78dfde';
      ctx.fillText(t.toFixed(1) + ' s', 355, 40);
      for (let i = 0; i < 24; i++) {
        const h = 64 + 18 * Math.cos(t * 2 + i * 0.52) + 22 * Math.sin(i * 0.34 + t) + i;
        ctx.fillStyle = i < 16 ? '#72a6ff' : '#61e5d0';
        ctx.fillRect(26 + i * 18, 183 - h, 12, h);
      }
      pending = true;
      canvas.toBlob(
        (blob) => {
          pending = false;
          if (!blob || !fps) return;
          frame(blob);
          send({ media: 'frame', blob });
        },
        'image/jpeg',
        0.75,
      );
    }, 120);
  };
  function signal(d) {
    if (student && d.media === 'frame' && live() && d.blob instanceof Blob) frame(d.blob);
    else if (student && d.media === 'stop') stop();
  }
  return { stop, signal, ready: enabled };
}

const recordings = new Map();
function openDB() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open('xw-classroom-v1', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('lessons');
    r.onerror = () => reject(r.error);
    r.onsuccess = () => resolve(r.result);
  });
}
async function persistClip(id, record) {
  recordings.set(id, record);
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tr = db.transaction('lessons', 'readwrite');
      tr.objectStore('lessons').put(record, id);
      tr.oncomplete = resolve;
      tr.onabort = reject;
      tr.onerror = reject;
    });
    db.close();
  } catch {
    note('浏览器未授权本地存储，录制仅在本页保留。');
  }
}
async function readClips(course) {
  try {
    const db = await openDB(),
      store = db.transaction('lessons').objectStore('lessons');
    await new Promise((resolve, reject) => {
      const r = store.openCursor();
      r.onerror = reject;
      r.onsuccess = () => {
        const cursor = r.result;
        if (!cursor) return resolve();
        if (cursor.value.course === course) recordings.set(cursor.key, cursor.value);
        cursor.continue();
      };
    });
    db.close();
  } catch {}
  return [...recordings.values()]
    .filter((r) => r.course === course && (course !== 0 || r.topic === courses[0].topic))
    .sort((a, b) => b.time - a.time);
}
function recorder(s, c, done) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  if (!canvas.captureStream || !window.MediaRecorder)
    throw Error('浏览器不支持课件录制，请改用 Chrome。');
  const ctx = canvas.getContext('2d');
  const markers = [];
  let previous = '';
  const began = performance.now();
  function draw() {
    const event = s.page + '/' + s.quiz;
    if (event !== previous) {
      previous = event;
      const cue =
        s.quiz === 'done'
          ? ['测验解析', 4]
          : s.quiz === 'on'
            ? ['随堂提问', 3]
            : [
                ['开场', 0],
                ['示例讲解', 1],
                ['重点解析', 2],
              ][s.page];
      markers.push({ time: (performance.now() - began) / 1000, label: cue[0], rank: cue[1] });
    }

    ctx.fillStyle = '#14285c';
    ctx.fillRect(0, 0, 960, 540);
    const text = (v, x, y, size, color = '#fff') => {
      ctx.fillStyle = color;
      ctx.font = '600 ' + size + 'px sans-serif';
      ctx.fillText(v, x, y, 850);
    };
    text('向唯课堂   /   ' + c.title, 45, 64, 24, '#bcd9ff');
    text([c.topic, c.unit, c.formula][s.page], 45, 175, 48);
    if (s.page === 1)
      c.labels.forEach((l, i) => {
        ctx.fillStyle = '#2d4888';
        ctx.fillRect(45 + i * 290, 230, 270, 130);
        text(l, 68 + i * 290, 270, 22, '#c2ddff');
        text(c.values[i], 68 + i * 290, 330, 34);
      });
    else text(s.page === 2 ? c.explain : c.unit, 48, 272, 26, '#c2ddff');
    text(
      '第 ' + (s.page + 1) + ' 页     /    ' + Math.floor((Date.now() - s.start) / 1000) + ' s',
      47,
      492,
      21,
      '#8bd6eb',
    );
    if (s.quiz === 'on') text(c.question, 45, 425, 22, '#ffde81');
    if (s.quiz === 'done') text('随堂测验答案　' + c.options[c.answer], 45, 425, 22, '#72efcb');
    const ink = $('ink');
    if (ink) ctx.drawImage(ink, 0, 0, 960, 540);
  }
  draw();
  const stream = canvas.captureStream(8),
    chunks = [],
    mr = new MediaRecorder(stream, { videoBitsPerSecond: 450000 });
  const time = Date.now();
  mr.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  mr.onstop = async () => {
    stream.getTracks().forEach((t) => t.stop());
    if (!chunks.length) return note('本次未产生有效视频，请重新录制。');
    const record = {
      course: s.course,
      topic: c.topic,
      session: s.start,
      time,
      markers,
      duration: (stopped - began) / 1000,
      blob: new Blob(chunks, { type: mr.mimeType }),
    };
    await persistClip(time, record);
    done(record);
  };
  mr.start(1000);
  const pulse = setInterval(draw, 200);
  const max = setTimeout(stop, 300000);
  let stopped;
  function stop() {
    stopped ??= performance.now();
    clearInterval(pulse);
    clearTimeout(max);
    if (mr.state === 'recording') mr.stop();
  }
  return stop;
}
