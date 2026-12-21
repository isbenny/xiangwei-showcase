const courses = {
  assembly: [
    '轴套装配',
    'SolidWorks  /  装配练习',
    '把轴套装上阶梯轴',
    '将两个 STEP 零件分别导入新装配体，固定阶梯轴，保持轴套浮动。先做同心配合，再让轴套端面贴合轴肩。每做一步，拖动轴套观察变化。两个零件的名义配合直径都是 20 mm。',
    [
      ['shaft.step', '阶梯轴 · STEP'],
      ['sleeve.step', '轴套 · STEP'],
    ],
    '如果轴套也不能转动，该怎么做？',
    ['重复添加同心配合', '在同心配合中锁定旋转', '只改变零件显示颜色'],
    1,
    '在这个简化模型中，端面重合限制了轴向移动。同心配合再锁定旋转，就可以约束剩下的转动。',
  ],
  drawing: [
    '出图检查',
    '工程图  /  孔位标注',
    '从安装板模型出一张图',
    '导入安装板模型，创建俯视图和侧视图。板长 120 mm、宽 80 mm、厚 12 mm，四个通孔直径为 8 mm。以左边和底边为起点，标出两列、两排孔心的位置。',
    [
      ['plate.step', '安装板 · STEP'],
      ['plate.dxf', '俯视轮廓 · DXF'],
    ],
    '左右两列孔心间距是多少？',
    ['90 mm', '105 mm', '120 mm'],
    0,
    '两列孔心距左边分别为 15 mm 和 105 mm。相减得 90 mm。上下两排孔心间距为 50 mm。练习图未定义加工公差。',
  ],
  bom: [
    '整机 BOM',
    '非标设计  /  物料清单',
    '核对一台设备的螺钉用量',
    '逐层检查单套用量和整机用量。三座工位，每座两套夹具，每套四颗相同规格的螺钉。下载清单，分别修改工位数和夹具数量，检查计算结果。',
    [['bom.csv', '物料练习表 · CSV']],
    '整台设备只增加一套夹具，需要几颗螺钉？',
    ['24 颗', '36 颗', '28 颗'],
    2,
    '六套夹具增加到七套，七乘四等于二十八。这里没有计算备件，整机汇总行也不能再和下层数量相加。',
  ],
  interview: [
    '项目面试',
    '机械求职  /  3C 项目',
    '讲清你在设备项目里的职责',
    '听一段面试课录播，选一个自己参与过的模组，用职责、判断依据和验证结果组织回答。按提纲复盘简历、谈薪条件和岗位推荐意向。',
    [['interview.txt', '面试与求职提纲 · TXT']],
    '哪种表述更方便面试官继续追问？',
    ['我很熟悉非标设计', '我负责中框定位，按尺寸记录核对了试装偏差', '我全程参与过大型项目'],
    1,
    '具体的职责、依据和验证记录更容易核实。示例仅演示表达方式，回答应使用自己的经历。',
  ],
};
const $ = (id) => document.getElementById(id),
  q = new URL(location.href);
const requested = q.searchParams.get('lesson'),
  id = Object.hasOwn(courses, requested) ? requested : 'assembly';
for (const [k, row] of Object.entries(courses)) {
  const a = document.createElement('a');
  q.searchParams.set('lesson', k);
  a.href = q.href;
  a.textContent = row[0];
  if (k === id) a.setAttribute('aria-current', 'page');
  $('track').append(a);
}
const [, type, name, intro, files, question, answers, correct, note] = courses[id];
for (const [k, v] of Object.entries({ tagline: type, name, intro, question })) $(k).textContent = v;
document.title = name + ' · 向唯课堂';
const video = $('lesson');
if (id !== 'interview') video.poster = 'media/' + id + '.jpg';
else {
  video.style.aspectRatio = '16 / 9';
  video.preload = 'auto';
}
video.src = 'media/' + (id === 'interview' ? 'lesson' : id) + '.mp4';
for (const [file, label] of files) {
  const a = document.createElement('a');
  a.href = 'practice/' + file;
  a.textContent = '↓  ' + label;
  a.className = 'button primary';
  a.download = file;
  $('files').append(a);
}
answers.forEach((text, n) => {
  const el = document.createElement('button');
  el.textContent = 'ABC'[n] + '　' + text;
  el.setAttribute('aria-pressed', 'false');
  el.onclick = () => {
    for (const b of $('answers').children) b.setAttribute('aria-pressed', String(el === b));
    $('feedback').textContent = (n === correct ? '回答正确。' : '再想一想。') + note;
  };
  $('answers').append(el);
});
