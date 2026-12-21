import { topics } from './topics.mjs';
import {
  lessonPages,
  transcript,
  series,
  preset,
  make,
  short,
  clean,
  timing,
  subs,
  srt,
  attribution,
  common,
} from './story.mjs';
import { durations } from './durations.mjs';
import { mix, rate } from './mix.mjs';
import { dub, stopWorker, media, courseware, release } from './source.mjs';
import { encode, surface, mute, sync } from './encode.mjs';
import { painter } from './paint.mjs';
const $ = (id) => document.getElementById(id),
  show = (id, visible) => ($(id).hidden = !visible);
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const paths = {
  idea: 'M9 18h6M10 21h4M9 15c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8z',
  slides: 'M3 4h18v13H3z M12 17v4M7 21h10M7 12l4-4 3 3 3-2',
  script: 'M5 2h10l4 4v16H5zM14 2v6h5M9 12h6M9 16h5',
  talk: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6',
  record: 'M3 5h12v14H3zM15 10l6-4v12l-6-4',
  play: 'M7 4l13 8-13 8z',
  pause: 'M7 4v16M17 4v16',
  edit: 'M15 5l4 4M3 21l5-1L21 7l-4-4L4 16z',
  expand: 'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',
};
const icon = (n) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[n]}"/></svg>`;
const modes = { idea: '一句话', slides: '课件', script: '脚本', talk: '口播', record: '录播' };
const clock = (t) =>
  String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const canvas = $('picture'),
  draw = painter(canvas.getContext('2d', { alpha: false })),
  demo = $('demo');
let current,
  draft,
  mode = 'idea',
  upload,
  teacher,
  slides = [],
  ctx,
  sound,
  playing = false,
  position = 0,
  epoch = 0,
  raf,
  busy,
  toast,
  edited = -1,
  rawDirty = false,
  dirty = false,
  inst = 0,
  result,
  listen;
let manualTitle = false;
const offers = {
  assembly: '主页领取 · 装配零件',
  drawing: '主页领取 · 练习图纸',
  bom: '主页领取 · 物料清单',
  interview: '主页领取 · 面试提纲',
};
function offer(id) {
  $('call').value = offers[id] || '点进主页 · 试听课程';
}
for (const [index, row] of topics.entries())
  $('topics').add(new Option(row[0] + '  /  ' + row[1], String(index)));
$('topics').onchange = (e) => {
  if (e.target.value === '') return;
  const row = topics[Number(e.target.value)];
  manualTitle = false;
  $('sample').value = '';
  $('raw').value = row[1];
  split();
  offer(row[6]);
  message('分镜已准备好，点击「生成有声预览」试听。');
};

function message(s, stop = false) {
  clearTimeout(toast);
  $('status').querySelector('span').textContent = s;
  show('status', true);
  show('cancel', stop);
  if (!busy) toast = setTimeout(() => show('status', false), 5200);
}
$('cancel').onclick = () => {
  busy?.abort();
  stopWorker();
};
async function task(start, fn, cancellable = true) {
  if (busy) return;
  const ctl = (busy = new AbortController());
  for (const b of document.querySelectorAll('main button,main input,main select,main textarea,nav button')) {
    b.dataset.wasDisabled = b.disabled ? '1' : '0';
    b.disabled = true;
  }
  message(start, cancellable);
  let answer;
  try {
    answer = await fn(ctl.signal);
  } catch (err) {
    answer = ctl.signal.aborted ? '操作已停止，之前的预览仍可播放。' : err.message || '未完成，请重试。';
  } finally {
    busy = null;
    for (const b of document.querySelectorAll('[data-was-disabled]')) {
      b.disabled = b.dataset.wasDisabled === '1';
      delete b.dataset.wasDisabled;
    }
    if (answer) message(answer);
    else show('status', false);
    buttons();
  }
}
function buttons() {
  $('export').disabled = $('sub').disabled = $('send').disabled = $('pack').disabled = dirty || !current;
  $('build').textContent = dirty ? '生成有声预览' : '重新合成预览';
  show('quick', !!current?.prebuilt && !dirty);
  $('stageName').textContent = dirty ? '上次预览 · 待更新' : current?.prebuilt ? '示范成片' : '成片预览';
}
function change(raw = false) {
  pause();
  if (raw) rawDirty = true;
  dirty = true;
  result = null;
  buttons();
}
function audio() {
  ctx ??= new AudioContext({ sampleRate: rate });
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function audioBuffer(samples) {
  const buffer = audio().createBuffer(1, samples.length, rate);
  buffer.copyToChannel(samples, 0);
  return buffer;
}
function playState(value) {
  playing = value;
  $('screen').classList.toggle('playing', value);
  $('play').innerHTML = icon(value ? 'pause' : 'play');
  $('play').setAttribute('aria-label', value ? '暂停' : '播放');
  $('centerPlay').setAttribute('aria-label', value ? '暂停视频' : '播放视频');
}
function paint(t) {
  if (!current) return;
  position = Math.max(0, Math.min(t, current.seconds));
  $('seek').value = position;
  $('clock').textContent = clock(position) + ' / ' + clock(Math.ceil(current.seconds));
  if (!current.prebuilt) draw(current, position, current.energy[Math.floor(position * 60)] || 0);
  const idx = current.shots.findIndex((s) => position < s.to);
  for (const sel of ['#segments button', '.scene']) {
    document
      .querySelectorAll(sel)
      .forEach((el, i) => el.classList.toggle('active', i === (idx < 0 ? current.shots.length - 1 : idx)));
  }
}
function pause() {
  cancelAnimationFrame(raf);
  demo.pause();
  mute(current);
  if (sound) {
    sound.onended = null;
    try {
      sound.stop();
    } catch {}
    sound.disconnect();
    sound = null;
  }
  listen?.stop();
  listen = null;
  playState(false);
}
function tick() {
  if (!playing) return;
  const t = current.prebuilt ? demo.currentTime : ctx.currentTime - epoch;
  if (t >= current.seconds || (current.prebuilt && demo.ended)) {
    pause();
    paint(current.seconds);
    return;
  }
  if (!current.prebuilt) sync(current, t, true);
  paint(t);
  raf = requestAnimationFrame(tick);
}
function seek(t) {
  const go = playing;
  pause();
  if (current.prebuilt) demo.currentTime = t;
  else sync(current, t, false);
  paint(t);
  if (go) toggle();
}
async function toggle() {
  if (playing) return pause();
  if (position >= current.seconds - 0.06 || (demo.ended && current.prebuilt)) seek(0);
  try {
    if (current.prebuilt) await demo.play();
    else {
      const c = audio();
      await c.resume();
      sound = c.createBufferSource();
      sound.buffer = current.buffer;
      sound.connect(c.destination);
      epoch = c.currentTime - position;
      sound.start(0, position);
    }
    playState(true);
    tick();
  } catch {
    pause();
    message('播放未启动，请检查音频输出和浏览器权限后重试。');
  }
}
$('centerPlay').innerHTML = icon('play');
$('centerPlay').onclick = $('play').onclick = toggle;
$('expand').innerHTML = icon('expand');
$('expand').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if ($('screen').parentElement.requestFullscreen) await $('screen').parentElement.requestFullscreen();
    else if (current.prebuilt) demo.webkitEnterFullscreen();
    else throw Error();
  } catch {
    message('当前浏览器不支持全屏。');
  }
};
$('seek').oninput = (e) => seek(+e.target.value);
demo.onended = () => {
  pause();
  paint(current.seconds);
};
function setProject(p) {
  pause();
  current?.toFree?.forEach(release);
  current = p;
  result = null;
  dirty = rawDirty = false;
  $('trial').href = 'trial.html' + (p.id ? '?lesson=' + p.id : '');
  show('demo', p.prebuilt);
  show('picture', !p.prebuilt);
  if (p.prebuilt) {
    demo.poster = 'media/' + p.id + '.jpg';
    demo.src = 'media/' + p.id + '.mp4';
    demo.load();
  }
  $('seek').max = p.seconds;
  $('segments').innerHTML = p.shots
    .map(
      (s, i) =>
        `<button style="flex:${s.duration}" aria-label="定位镜头 ${i + 1}">${String(i + 1).padStart(2, '0')}</button>`,
    )
    .join('');
  Array.from($('segments').children).forEach((el, i) => (el.onclick = () => seek(p.shots[i].from + 0.06)));
  storyboard();
  paint(0);
  buttons();
}
function storyboard() {
  const a = draft.scenes;
  $('count').textContent = a.length + ' 个镜头';
  $('scenes').innerHTML = a
    .map(
      (
        s,
        i,
      ) => `<article class="scene"><span class="tag">${i === 0 ? '钩子' : i === a.length - 1 ? '引流' : String(i).padStart(2, '0')}</span>
 <button class="jump" data-index="${i}"><strong>${esc(s.title)}</strong>${!dirty && current?.shots[i] ? clock(current.shots[i].from) : '编辑'}<p>${esc(s.text || '使用选段原声 · 点击补充字幕')}</p></button>
 <button class="edit" aria-label="修改镜头 ${i + 1}" data-index="${i}">${icon('edit')}</button></article>`,
    )
    .join('');
  $('scenes')
    .querySelectorAll('button')
    .forEach(
      (b) =>
        (b.onclick = () => {
          const i = +b.dataset.index;
          if (!dirty && b.classList.contains('jump')) seek(current.shots[i].from + 0.45);
          else edit(i);
        }),
    );
}
function edit(i) {
  pause();
  if (rawDirty) {
    message('素材已更换，请先点「拆分镜头」。');
    return;
  }
  edited = i;
  const s = draft.scenes[i];
  $('shotTitle').value = i === 0 ? draft.title : s.title;
  $('shotTitle').maxLength = i === 0 ? 26 : 18;
  $('lineLabel').textContent = s.source ? '原声对应字幕（可选）' : '配音文稿';
  $('line').maxLength = s.source ? 420 : 90;
  $('line').value = s.text;
  $('editHelp').textContent = s.source
    ? '保留原音，字幕按字数分配在选段内。'
    : '修改后点击生成有声预览。自定义文案将调用本机语音模型。';
  $('dialog').showModal();
}
$('dismiss').onclick = () => $('dialog').close();
$('apply').onclick = () => {
  const s = draft.scenes[edited],
    line = clean($('line').value),
    title = clean($('shotTitle').value);
  if (!title || (!line && !s.source)) {
    $('editHelp').textContent = '请填写标题和讲解文案。';
    return;
  }
  s.title = title;
  s.text = line;
  if (!edited) $('title').value = draft.title = title;
  $('dialog').close();
  change();
  storyboard();
};
function options() {
  return {
    voice: $('voice').value,
    host: $('host').value,
    brand: clean($('brand').value),
    call: clean($('call').value),
    music: $('music').checked,
    caption: $('caption').checked,
    theme: draft.theme,
  };
}
function type(name) {
  mode = name;
  const isAV = name === 'record' || name === 'talk',
    isSlides = name === 'slides';
  for (const b of $('modes').children) b.setAttribute('aria-pressed', String(b.dataset.mode === name));
  show('upload', isAV || isSlides);
  show('range', !!upload && isAV);
  show('rawLabel', !isSlides);
  $('file').accept = isSlides
    ? '.pdf,.pptx,.txt,.md,image/png,image/jpeg'
    : name === 'record'
      ? 'video/mp4,video/quicktime,video/webm'
      : 'audio/*,video/mp4,video/quicktime,video/webm';
  $('fileName').textContent = isSlides ? '添加教学课件' : isAV ? '选择' + modes[name] + '文件' : '';
  $('fileHelp').textContent = isSlides
    ? 'PDF 保留原页 · PPTX 提取文字 · 最多 8 页，也支持图片、TXT'
    : name === 'record'
      ? '带声音的 MP4、MOV 或 WebM，自动寻找讲解密集的片段。'
      : '音频或真人口播视频，保留原声。视频将作为同步老师小窗。';
  $('prompt').textContent = isAV ? '这段原话的字幕（选填）' : name === 'idea' ? '知识点' : '口播脚本';
  $('raw').placeholder = isAV
    ? '可以粘贴选段逐字稿，留空则只保留原声。'
    : name === 'idea'
      ? '例如，为什么同心配合后轴套还能移动？'
      : '粘贴老师的课堂讲解，换行可拆分镜头。';
  $('raw').rows = name === 'script' ? 6 : 3;
  $('guide').textContent = isAV
    ? '保留中段原声，首尾自动配音。'
    : isSlides
      ? '导入后可逐页修改讲稿。'
      : name === 'script'
        ? '自动补充开头和结尾。'
        : '陈述知识点可直接成片。';
  show(
    'rewriteRow',
    ['localhost', '127.0.0.1'].includes(location.hostname) && ['idea', 'script'].includes(name),
  );
  show('audition', isAV);
  show('bank', name === 'idea');
  $('topics').value = '';
  $('trySource').textContent = isSlides
    ? '试用 3C 项目面试课件'
    : name === 'record'
      ? '试用机械面试录播'
      : '试用机械面试原声';
}
function discard(item) {
  if (item?.video && [current?.video, current?.teacher].includes(item.video)) {
    (current.toFree ??= []).push(item);
  } else release(item);
}
function clearSource() {
  manualTitle = false;
  discard(upload);
  upload = null;
  slides = [];
  $('file').value = '';
}
$('modes').innerHTML = Object.entries(modes)
  .map(([id, label]) => `<button data-mode="${id}">${icon(id)}${label}</button>`)
  .join('');
for (const b of $('modes').children)
  b.onclick = () => {
    if (mode === b.dataset.mode) return;
    const previous = mode;
    $('sample').value = '';
    change(true);
    clearSource();
    offer();
    type(b.dataset.mode);
    $('raw').value =
      mode === 'script' && previous === 'idea'
        ? draft.scenes
            .slice(1, -1)
            .map((s) => s.text)
            .join('\n')
        : '';
    $('scenes').innerHTML = '<small>选择素材后，点击「拆分镜头」或直接生成预览。</small>';
    $('count').textContent = '待生成';
    $('title').value = '';
  };
function loadPreset(n) {
  pause();
  clearSource();
  type('idea');
  inst = n;
  draft = preset(n);
  $('teacher').textContent = '＋ 添加老师照片或视频';
  show('normal', false);
  discard(teacher);
  teacher = null;
  $('face').value = '';
  $('raw').value = $('title').value = draft.title;
  $('voice').value = n === 1 ? 'f' : 'm';
  $('host').value = 'right';
  $('music').checked = $('caption').checked = true;
  offer(draft.id);
  $('brand').value = '向唯课堂';
  $('sample').value = n;
  $('quick').href = 'media/' + draft.id + '.mp4';
  const shots = timing(draft.scenes.map((s, i) => ({ ...s, duration: durations[n][i] })));
  setProject({
    ...draft,
    settings: options(),
    prebuilt: true,
    shots,
    captions: subs(shots),
    seconds: shots.at(-1).to,
  });
}
$('sample').onchange = (e) => loadPreset(+e.target.value);
function split() {
  if (['talk', 'record'].includes(mode) && !upload) throw Error('请先选择带有讲解声音的素材。');
  if (mode === 'slides' && !slides.length) throw Error('请先导入课件。');
  const next = make(mode, $('raw').value, '', '', slides);
  if (upload) {
    next.title = short(upload.name, 20) || '课堂实录';
    next.scenes[1].title = next.title;
  }
  if (upload?.example || slides.example) {
    next.id = 'interview';
    next.subject = '3C · 项目面试';
    next.scenes[0].text = common[9];
    next.scenes.at(-1).text = common[10];
    next.scenes.at(-1).title = '面试准备清单';
    if (slides.example) {
      next.title = '中框夹具项目，面试怎么讲？';
      ['项目背景', '个人职责', '验证依据'].forEach((title, i) => (next.scenes[i + 1].title = title));
    }
    offer('interview');
  }
  if (manualTitle) next.title = $('title').value;
  draft = next;
  rawDirty = false;
  $('title').value = draft.title;
  change();
  storyboard();
}
$('generate').onclick = () => {
  try {
    split();
    message('分镜已整理，点铅笔可以逐段修改。');
  } catch (e) {
    message(e.message);
  }
};
$('raw').oninput = () => {
  if (mode === 'idea' && ($('sample').value !== '' || $('topics').value !== '')) offer();
  $('topics').value = '';
  $('sample').value = '';
  change(true);
};
$('title').oninput = (e) => {
  manualTitle = true;
  draft.title = e.target.value;
  change();
};
for (const id of ['brand', 'call', 'voice', 'host', 'music', 'caption', 'start', 'end'])
  $(id).oninput = () => change();
$('file').onchange = () => loadFile($('file').files[0]);
$('trySource').onclick = () => loadFile(null, true);
function loadFile(f, sample = false) {
  if (!f && !sample) return;
  pause();
  task(
    '正在本机读取素材…',
    async () => {
      if (sample) {
        if (mode === 'slides')
          f = new File([lessonPages.join('\n\n')], '手机中框夹具项目面试.txt', { type: 'text/plain' });
        else {
          const video = mode === 'record',
            ext = video ? 'mp4' : 'mp3',
            r = await fetch('media/lesson.' + ext);
          if (!r.ok) throw Error('示例素材未加载，请重试。');
          f = new File([await r.blob()], '机械项目面试答题示范.' + ext, {
            type: video ? 'video/mp4' : 'audio/mpeg',
          });
        }
      }

      if (mode === 'slides') {
        const next = await courseware(f);
        if (!next.length) throw Error('没有可用的文字或图片。');
        slides = next;
        slides.example = sample;
        $('fileHelp').textContent = '已读取 ' + next.length + ' 页，文字取每页前 54 字，请核对。';
      } else {
        const next = await media(f);
        if (mode === 'record' && !next.video) {
          release(next);
          throw Error('请使用带声音的视频文件。');
        }
        $('raw').value = sample ? transcript : '';
        if (sample) $('voice').value = 'm';
        discard(upload);
        upload = next;
        upload.example = sample;
        upload.name = f.name.replace(/\.[^.]+$/, '');
        show('range', true);
        $('start').value = upload.range[0].toFixed(2);
        $('end').value = upload.range[1].toFixed(2);
        $('hint').textContent = '共 ' + upload.duration.toFixed(1) + ' 秒 · 按声音强度选择，可调整至 60 秒。';
      }
      manualTitle = false;
      if (!sample) offer();
      $('fileName').textContent = f.name;
      $('file').value = '';
      split();
      return '已生成分镜。请检查字幕和选段。';
    },
    false,
  );
}
function selection() {
  const a = +$('start').value,
    b = +$('end').value;
  if (!upload || a < 0 || b - a < 0.5 || b - a > 60 || b > upload.duration + 0.01)
    throw Error('请把起止时间设在素材内，时长 0.5 到 60 秒。');
  return upload.audio.slice(Math.round(a * rate), Math.round(b * rate));
}
$('audition').onclick = () => {
  if (listen) {
    pause();
    return;
  }
  try {
    pause();
    const c = audio();
    listen = c.createBufferSource();
    listen.buffer = audioBuffer(selection());
    listen.connect(c.destination);
    listen.start();
    $('audition').textContent = '停止试听';
    listen.onended = () => {
      listen = null;
      $('audition').textContent = '试听选段';
    };
  } catch (e) {
    message(e.message);
  }
};
$('face').onchange = () => {
  const f = $('face').files[0];
  if (!f) return;
  task(
    '读取老师素材…',
    async () => {
      const next = await media(f, true);
      discard(teacher);
      teacher = next;
      $('teacher').textContent = f.name;
      show('normal', true);
      $('host').value = 'right';
      change();
      return '已选择讲师素材，视频按原画面循环，配音保持不变。';
    },
    false,
  );
};
$('normal').onclick = () => {
  discard(teacher);
  teacher = null;
  $('teacher').textContent = '＋ 添加老师照片或视频';
  $('face').value = '';
  show('normal', false);
  change();
};
$('build').onclick = () => {
  pause();
  audio();
  task('正在准备有声预览…', async (signal) => {
    if (rawDirty) split();
    if (!clean(draft.title)) throw Error('请填写视频标题。');
    const settings = options(),
      tracks = [];
    for (const [i, s] of draft.scenes.entries()) {
      if (signal.aborted) return;
      const tell = (t) => message(i + 1 + ' / ' + draft.scenes.length + '　' + t, true);
      tell(s.source ? '保留原声' : '正在制作配音…');
      const data = s.source ? selection() : await dub(s, settings.voice, tell, signal);
      tracks.push(data);
    }
    if (signal.aborted) return;
    const p = mix(draft, settings, tracks);
    if (p.seconds > 100) throw Error('成片超过 100 秒，请精简脚本后重试。');
    p.id = draft.id;
    p.buffer = audioBuffer(p.samples);
    p.video = upload?.video;
    p.start = Number($('start').value) || 0;
    p.recording = mode === 'record';
    p.teacher = teacher?.img;
    p.slides = slides;
    p.credit = upload
      ? '原声片段 · 首尾合成配音'
      : teacher || settings.host === 'off'
        ? '合成配音'
        : '合成配音 · 插画讲师';
    setProject(p);
    return '预览已就绪，可播放或继续调整。';
  });
};
$('rewrite').onclick = () =>
  task('本机模型正在整理分镜…', async (signal) => {
    const input = clean($('raw').value);
    if (!input) throw Error('请填写要讲解的主题。');
    const res = await fetch('./outline', {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json', 'X-Film': 'draft' },
      body: JSON.stringify({ text: input }),
    });
    if (!res.ok) throw Error('本机模型未就绪，请启动配套工作台并检查 Ollama。');
    const answer = await res.json();
    if (!/试听|评论|主页|关注|收藏|练习册/.test(answer.scenes.at(-1).text))
      answer.scenes.push({ title: '跟老师继续学', text: common[3] });
    draft = { title: answer.title, theme: 'night', subject: '知识精讲', scenes: answer.scenes };
    $('title').value = draft.title;
    rawDirty = false;
    change();
    storyboard();
    return '已生成讲稿，请老师核对知识点后再制作。';
  });

function save(blob, name) {
  const url = URL.createObjectURL(blob),
    a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 90000);
}
async function output(signal) {
  if (dirty) throw Error('请先更新预览。');
  if (!result) {
    if (current.prebuilt) {
      const res = await fetch('media/' + current.id + '.mp4', { signal });
      if (!res.ok) throw Error('成片加载失败，请重试。');
      result = await res.blob();
    } else
      result = await encode(
        current,
        audio(),
        (progress) => message('正在导出　' + Math.round(progress * 100) + '%　请保持页面可见', true),
        signal,
      );
  }
  return result;
}
const ext = (b) => (b.type.includes('webm') ? 'webm' : 'mp4');
$('export').onclick = () => {
  pause();
  audio();
  task('正在导出…', async (signal) => {
    const movie = await output(signal);
    if (!signal.aborted) save(movie, 'xiangwei-lesson.' + ext(movie));
    return '已生成 ' + ext(movie).toUpperCase() + ' 视频。';
  });
};
$('sub').onclick = () =>
  save(new Blob([srt(current.shots)], { type: 'text/plain;charset=utf-8' }), 'xiangwei.srt');
const nets = { xhs: '小红书', douyin: '抖音', bilibili: 'B 站', wechat: '视频号', zhihu: '知乎' };
let profiles = [
  ['douyin', '向唯机械课堂', '主页领取配套练习，跟着老师做一遍。'],
  ['douyin', '非标设计手记', '你在项目里遇到过吗？评论区交流。'],
  ['xhs', '机械工程师笔记', '先收藏，下一次做项目时对照检查。'],
  ['bilibili', '机械实战课', '练习资料见课程页，欢迎在评论区分享思路。'],
  ['wechat', '向唯课堂', '点进主页，一起试听。'],
].map(([net, name, cta], i) => ({ id: 'xw' + (i + 1), net, name, cta, enabled: i !== 1 }));
try {
  const a = JSON.parse(localStorage.getItem('xw-mech-accounts'));
  if (
    Array.isArray(a) &&
    a.length &&
    a.every((p) => typeof p.name === 'string' && Object.hasOwn(nets, p.net) && /^[a-z0-9]+$/.test(p.id))
  )
    profiles = a;
} catch {}
let batch = '';
function posts() {
  return profiles
    .filter((x) => x.enabled)
    .map((p) => ({
      ...p,
      entry: attribution(p, batch, current.id),
      copy: [
        current.title,
        current.shots[0].text,
        current.shots[1].text.slice(0, 80),
        p.cta,
        '#' + current.subject + ' #机械设计 #非标自动化',
      ]
        .filter(Boolean)
        .join('\n\n'),
    }));
}
function updatePosts() {
  const a = posts();
  $('posts').innerHTML = a
    .map(
      (p) =>
        `<article><b>${nets[p.net]} · ${esc(p.name)}</b><p>${esc(p.copy)}</p><a class="link" target="_blank" rel="noopener" href="${esc(p.entry)}">查看课程入口 ↗</a></article>`,
    )
    .join('');
  $('packageInfo').textContent =
    (dirty ? '需先生成新预览 · ' : '') + a.length + ' 个账号 · 每个账号独立文案和渠道参数';
  $('pack').disabled = dirty;
}
function profileList() {
  $('profiles').innerHTML = profiles
    .map(
      (p, i) => `<div class="profile">
 <input type="checkbox" aria-label="选择账号 ${i + 1}" data-key="enabled" ${p.enabled ? 'checked' : ''}><select aria-label="平台 ${i + 1}" data-key="net">${Object.entries(
   nets,
 )
   .map(([net, name]) => `<option value="${net}" ${net === p.net ? 'selected' : ''}>${name}</option>`)
   .join('')}</select>
 <input aria-label="账号别名 ${i + 1}" data-key="name" maxlength="22" value="${esc(p.name)}" placeholder="填写账号别名"><input aria-label="引导语 ${i + 1}" data-key="cta" maxlength="64" value="${esc(p.cta)}" placeholder="该账号的文案结尾"></div>`,
    )
    .join('');
  Array.from($('profiles').children).forEach(
    (el, i) =>
      (el.oninput = (e) => {
        profiles[i][e.target.dataset.key] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        try {
          localStorage.setItem('xw-mech-accounts', JSON.stringify(profiles));
        } catch {
          message('浏览器未允许保存账号别名。');
        }
        updatePosts();
      }),
  );
  updatePosts();
}
$('add').onclick = () => {
  if (profiles.length >= 20) return message('演示版最多配置 20 个账号。');
  profiles.push({ id: Date.now().toString(36), net: 'douyin', enabled: true, name: '', cta: '' });
  profileList();
  $('profiles').lastChild.querySelector('[data-key=name]').focus();
};
function page(isAccount) {
  pause();
  show('desk', !isAccount);
  show('accounts', isAccount);
  $('manage').setAttribute('aria-pressed', String(isAccount));
  $('studio').setAttribute('aria-pressed', String(!isAccount));
  if (isAccount) {
    batch = 'film-' + Date.now().toString(36);
    profileList();
  }
  window.scrollTo(0, 0);
}
$('return').onclick = $('studio').onclick = () => page(false);
$('manage').onclick = $('send').onclick = () => page(true);
const csv = (v) => '"' + (/^[=+\-@]/.test(v.trim()) ? "'" : '') + v.replaceAll('"', '""') + '"';
$('pack').onclick = () => {
  const items = posts();
  if (!items.length || items.some((p) => !clean(p.name))) return message('请勾选账号并补全别名。');
  if (new Set(items.map((p) => p.net + '/' + p.name.trim())).size !== items.length)
    return message('同平台的账号别名不能重复。');
  audio();
  task('正在打包…', async (signal) => {
    const movie = await output(signal);
    if (signal.aborted) return;
    const c = surface();
    painter(c.getContext('2d'))(current, 0.75, 0.22);
    const cover = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.94));
    const files = {
      'cover.jpg': new Uint8Array(await cover.arrayBuffer()),
      ['lesson.' + ext(movie)]: new Uint8Array(await movie.arrayBuffer()),
      'captions.srt': fflate.strToU8(srt(current.shots)),
    };
    const rows = [['平台', '账号别名', '发布文案', '课程入口', '进度']];
    for (const p of items) {
      files[p.net + '-' + p.id + '.txt'] = fflate.strToU8(p.copy + '\n\n' + p.entry);
      rows.push([nets[p.net], p.name, p.copy, p.entry, '待人工发布']);
    }
    files['accounts.csv'] = fflate.strToU8('\uFEFF' + rows.map((r) => r.map(csv).join(',')).join('\r\n'));
    save(new Blob([fflate.zipSync(files, { level: 0 })], { type: 'application/zip' }), batch + '.zip');
    return '已打包 ' + items.length + ' 个账号的素材，未对外发布。';
  });
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !busy) pause();
});
const request = new URLSearchParams(location.search).get('lesson');
loadPreset(
  Math.max(
    0,
    series.findIndex((x) => x.id === request),
  ),
);
if (request === 'interview') {
  $('modes').querySelector('[data-mode=record]').click();
  loadFile(null, true);
}
