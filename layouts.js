// Adapted from the owner's content studio. Only the six-page note renderer is included.
function paintLessonCard(c, id, f, s, frame, qr) {
  const g = c.getContext('2d'),
    images = [frame],
    demo = false;
  const bold = s.theme === 'bold',
    simple = s.theme === 'notion';
  const [ink, paper, red, sun, mid] =
    {
      editorial: ['#301923', '#fff1d8', '#bf2c17', '#ffbe65', '#633e43'],
      message: ['#342467', '#f2f1ff', '#5539bd', '#bfbaff', '#514978'],
      blueprint: ['#123453', '#f0f8ff', '#004f99', '#92ecce', '#374e6c'],
    }[s.theme] ||
    (bold
      ? ['#181624', '#ffdf36', '#be254a', '#ffb4c9', '#594839']
      : simple
        ? ['#123e36', '#f3f5ec', '#116952', '#bef17c', '#406652']
        : ['#142e58', '#fff9e9', '#d43d23', '#ffdf4e', '#4a6281']);
  const white = '#fffefa';
  function rect(x, y, w, h, color, r = 0, line = '', weight = 4) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fillStyle = color;
    g.fill();
    if (line) {
      g.lineWidth = weight;
      g.strokeStyle = line;
      g.stroke();
    }
  }
  function path(d, col = ink, sw = 6, fill = '') {
    let p = new Path2D(d);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (fill) {
      g.fillStyle = fill;
      g.fill(p);
    }
    if (sw) {
      g.strokeStyle = col;
      g.lineWidth = sw;
      g.stroke(p);
    }
  }
  function group(x, y, a, k, fn) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(k, k);
    fn();
    g.restore();
  }
  function dot(x, y, r, col) {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fillStyle = col;
    g.fill();
  }
  function font(size, b = 800) {
    g.font = b + ' ' + size + 'px "PingFang SC","Hiragino Sans GB",sans-serif';
    g.textBaseline = 'middle';
  }
  function words(t, x, y, w, h, size, col = ink, b = 800, center = false, hi = false) {
    let rows;
    for (; size > 22; size -= 2) {
      font(size, b);
      rows = [''];
      for (const ch of t) {
        let last = rows.length - 1;
        if (ch === '\n') rows.push('');
        else if (g.measureText(rows[last] + ch).width > w - 2) {
          if ('，。？！」、：；）'.includes(ch) && rows[last].length > 1) {
            let q = rows[last].slice(-1);
            rows[last] = rows[last].slice(0, -1);
            rows.push(q + ch);
          } else rows.push(ch);
        } else rows[last] += ch;
      }
      if (rows.length * size * 1.28 <= h) {
        // Wrap at phrase boundaries first. Keep punctuation and units attached.
        if (rows.length > 1 && t.length <= 95 && !t.includes('\n')) {
          const n = rows.length,
            cache = new Map();
          function split(str, left) {
            const key = left + ':' + str;
            if (cache.has(key)) return cache.get(key);
            let best = null;
            for (let j = left === 1 ? str.length : 1; j <= str.length; j++) {
              const token = str.slice(0, j),
                rest = str.slice(j),
                width = g.measureText(token).width;
              if (width > w) break;
              if (/[\uD800-\uDBFF]$/.test(token)) continue;
              if (
                left > 1 &&
                (!rest || /^[\s，。？！」】、：；）]/.test(rest) || /[「【（]$/.test(token))
              )
                continue;
              const next = left > 1 ? split(rest, left - 1) : { cost: 0, rows: [] };
              if (!next) continue;
              let cost = next.cost + (1 - width / w) ** 2;
              if (
                left > 1 &&
                token.lastIndexOf('【') > token.lastIndexOf('】') &&
                rest.includes('】')
              )
                cost += 5;
              if (left > 1 && /[，。！：？、；｜]$/.test(token)) cost -= 0.24;
              if (
                left > 1 &&
                /(花圃|周长|围栏|面积|长方形|增加|序列号|铺满|函数|设备|为什么|什么|需要|资料|区别|变化)/.test(
                  token.slice(-1) + rest.slice(0, 1),
                )
              )
                cost += 0.75;
              if (left > 1 && /[0-9]/.test(token.at(-1)) && /^[%,.0-9]/.test(rest)) cost += 15;
              if (left > 1 && /[A-Za-z0-9_]/.test(token.at(-1)) && /^[A-Za-z0-9_]/.test(rest))
                cost += 1;
              if (!best || best.cost > cost) best = { cost, rows: [token, ...next.rows] };
            }
            cache.set(key, best);
            return best;
          }
          rows = split(t, n)?.rows || rows;
        }
        break;
      }
    }
    if (size <= 22) throw Error('TEXT_TOO_LONG');
    rows.forEach((v, i) => {
      const len = g.measureText(v).width,
        xx = center ? x + (w - len) / 2 : x,
        yy = y + h / 2 + (i - (rows.length - 1) / 2) * size * 1.28;
      if (hi && i === rows.length - 1)
        group(xx - 6, yy + 4, -0.014, 1, () => rect(0, 0, len + 12, size * 0.53, sun, 3));
      g.fillStyle = col;
      g.fillText(v, xx, yy);
    });
  }
  function sticker(t, x, y, w, bg = ink, col = white) {
    rect(x, y, w, 69, bg, 34);
    words(t, x + 15, y, w - 30, 69, 35, col, 800, true);
  }
  function star(x, y, r, fill = sun) {
    group(x, y, 0.13, r / 50, () =>
      path('M0 -50 Q5 -6 45 0 Q6 6 0 50 Q-6 6 -45 0 Q-6 -6 0 -50 Z', ink, 4, fill),
    );
  }
  function cat(x, y, k, a = 0, blink = false) {
    group(x, y, a, k, () => {
      // Original orange desk cat holding a blue pencil.
      path(
        'M-105 18 L-98 -103 Q-94 -115 -78 -103 L-33 -69 Q-9 -77 26 -68 L79 -103 Q95 -111 96 -88 L101 2 Q128 72 37 88 Q-101 103 -105 18Z',
        ink,
        7,
        '#ffad44',
      );
      path('M-23 -67 L-19 -44 M-2 -72 L1 -46 M20 -67 L19 -49', ink, 7);
      for (const i of [-1, 1]) {
        dot(i * 53, 24, 12, '#fa7743');
        if (blink) path('M' + (i * 42 - 8) + ' 3 l15 0', ink, 6);
        else dot(i * 42, 3, 7, ink);
        group(i * 87, 26, i * 0.09, 1, () => {
          path('M0 0 l' + i * 33 + ' -8 M0 14 l' + i * 30 + ' 4', ink, 4);
        });
      }
      path('M-6 10 L6 10 L0 16Z M0 16 Q-6 33 -18 19 M0 16 Q7 33 17 18', ink, 5);
      group(2, 79, -0.19, 1, () => {
        rect(-125, -14, 217, 28, '#4886dc', 6, ink, 5);
        path('M92 -14 L133 0 L92 14 Z', ink, 4, white);
        path('M118 -4 L132 0 L118 4Z', ink, 3, ink);
        rect(-132, -14, 24, 28, '#ff7969', 5, ink, 4);
      });
      for (let i of [-1, 1]) {
        dot(60 * i, 80 - 10 * i, 26, ink);
        dot(60 * i, 80 - 10 * i, 20, '#ffbf65');
      }
    });
  }
  function base(height, tag, index, night = false) {
    if (c.width !== 1080 || c.height !== height) {
      c.width = 1080;
      c.height = height;
    }
    rect(0, 0, 1080, height, night ? ink : paper);
    if (!bold && !night)
      for (let y = 38; y < height; y += 54) rect(0, y, 1080, 1.5, simple ? '#d9e4d9' : '#d6dfdc');
    if (!night && !simple && !bold) rect(42, 0, 2, height, '#e9ae99');
    const col = night ? white : ink;
    words(tag, 78, 50, 710, 60, 34, col, 700);
    words(index, 815, 52, 200, 52, 34, col, 700, true);
    rect(78, 128, 920, 4, col);
  }
  function paperCard(x, y, w, h, a = 0) {
    group(x, y, a, 1, () => {
      rect(10, 12, w, h, ink, 22);
      rect(0, 0, w, h, white, 22, ink, 4);
    });
  }
  function photo(i, x, y, w, h) {
    let im = images[i] || images[0];
    if (!im) return;
    let k = Math.min(w / im.width, h / im.height);
    g.drawImage(
      im,
      x + (w - im.width * k) / 2,
      y + (h - im.height * k) / 2,
      im.width * k,
      im.height * k,
    );
  }
  const steps = [s.one, s.two, s.three];
  function foot(i) {
    rect(78, 1306, 920, 4, ink);
    words(i, 78, 1320, 740, 78, 32, mid, 650);
    words('向唯课堂', 828, 1322, 176, 75, 30, red, 800, true);
  }
  function list(x, y, w, h, n = 3, progress = 3) {
    for (let i = 0; i < n; i++) {
      let v = y + i * h,
        show = progress >= i;
      g.save();
      g.globalAlpha = show ? 1 : 0.22;
      rect(x, v, w, h - 20, white, 20, ink, 4);
      rect(x + 26, v + (h - 20) / 2 - 34, 68, 68, simple ? sun : ink, 12);
      words(
        '0' + (i + 1),
        x + 26,
        v + (h - 20) / 2 - 33,
        68,
        66,
        36,
        simple ? ink : white,
        800,
        true,
      );
      words(steps[i], x + 125, v + 8, w - 151, h - 36, 49, ink, 700);
      g.restore();
    }
  }
  const fresh = ['editorial', 'message', 'blueprint'].includes(s.theme);
  function panel(x, y, w, h, a, b, accent = red) {
    rect(x, y, w, h, white, 24, ink, 3);
    words(a, x + 34, y + 12, w - 70, 82, 38, accent);
    words(b, x + 34, y + 100, w - 68, h - 128, 55, ink, 720);
  }
  function feature(i) {
    c.width = 1080;
    c.height = 1440;
    const title = i ? f.b : f.a;
    if (s.theme === 'editorial') {
      rect(0, 0, 1080, 1440, '#f64e2d');
      words('THE  EDIT     /     ' + s.who, 63, 40, 942, 85, 39, '#220f17');
      rect(65, 138, 950, 6, '#220f17');
      words(title, 62, 163, 954, 475, 148, white, 900);
      group(530, 773, -0.12, 1, () => {
        rect(-436, -98, 886, 196, '#221a22', 2);
        words(i ? '留给下次的自己' : '问题出在哪？', -418, -90, 840, 180, 86, '#ffed9e', 900, true);
      });
      words(i ? s.save : s.bad, 78, 949, 926, 327, 84, '#24161a');
      words('01    /    06      ' + (demo ? '虚构示例' : '场景练习'), 78, 1326, 900, 64, 34, white);
    } else if (s.theme === 'message') {
      rect(0, 0, 1080, 1440, '#e1e2ff');
      words(s.who, 72, 35, 760, 90, 38);
      words('01 / 06', 831, 35, 192, 90, 36);
      words(title, 68, 161, 943, 355, 110, ink, 900);
      rect(69, 565, 775, 288, white, 46);
      words(i ? s.tip : s.bad, 109, 584, 690, 250, 58);
      path('M100 802 L56 875 L200 839Z', white, 0, white);
      rect(180, 912, 824, 343, ink, 46);
      words(i ? s.save : s.good, 220, 929, 746, 304, 52, white);
      path('M963 1190 L1020 1280 L889 1247Z', ink, 0, ink);
      words((demo ? '虚构示例  ·  ' : '') + '误区和解析  →', 75, 1312, 934, 88, 39, red);
    } else {
      rect(0, 0, 1080, 1440, ink);
      for (let j = 0; j < 1440; j += 55) {
        rect(j, 0, 1, 1440, '#ffffff28');
        rect(0, j, 1080, 1, '#ffffff28');
      }
      words('FIELD GUIDE    /    ' + s.who, 68, 52, 965, 85, 36, sun);
      words(title, 70, 161, 939, 385, 120, white);
      for (let [j, t] of steps.entries()) {
        let y = 604 + j * 221;
        rect(72, y, 928, 195, j === 0 ? sun : ink, 8, sun, 3);
        words('0' + (j + 1), 94, y, 137, 195, 66, j === 0 ? ink : sun);
        words(t, 255, y + 5, 702, 180, 50, j === 0 ? ink : white);
      }
      words('01    /    06     ' + (demo ? '虚构示例' : '行动手册'), 74, 1319, 919, 75, 38, sun);
    }
  }
  function learning(i) {
    c.width = 1080;
    c.height = 1440;
    const t = i ? f.b : f.a,
      blue = '#103762',
      green = '#105342';
    if (s.theme === 'showcase') {
      rect(0, 0, 1080, 1440, '#124ae0');
      words(s.who, 58, 43, 980, 95, 52, '#ffed78');
      words(t, 56, 133, 966, 345, 117, white);
      rect(35, 512, 1010, 727, white, 20);
      if (!images[0]) throw Error('missing preview');
      photo(0, 53, 526, 974, 697);
      words(s.one, 62, 1254, 961, 144, 55, white);
    } else if (s.theme === 'circle') {
      const fog = g.createRadialGradient(558, 656, 120, 551, 669, 732);
      fog.addColorStop(0, '#ffb3ce');
      fog.addColorStop(1, '#fffafa');
      rect(0, 0, 1080, 1440, fog);
      words(s.who, 65, 127, 950, 153, 64, '#4b2230', 700, true);
      const end = Array.from(t.replace(/[。！？」】]+$/, ''))
        .slice(-5)
        .join('');
      const start = t.slice(0, t.lastIndexOf(end));
      if (start) words(start, 74, 318, 932, 515, 131, '#13131b', 900, true);
      words(end || t, 88, 890, 904, 228, 149, '#13131b', 900, true);
      path('M827 844 C155 722 -165 1106 330 1161 C1020 1240 1290 858 706 816', '#e22c31', 16);
    } else if (s.theme === 'blackboard') {
      rect(0, 0, 1080, 1440, '#be8252');
      rect(15, 18, 1050, 1400, '#533720');
      rect(22, 25, 1036, 1376, '#104139');
      const grad = g.createRadialGradient(450, 510, 40, 490, 530, 951);
      grad.addColorStop(0, '#2c6856');
      grad.addColorStop(1, '#0d342f');
      rect(25, 28, 1030, 1370, grad);
      let r = 37;
      for (let j = 0; j < 8500; j++) {
        r = (r * 16807) % 2147483647;
        let x = r % 1000;
        r = (r * 16807) % 2147483647;
        rect(39 + x, 40 + (r % 1340), 3, 2, '#ffffff13');
      }
      words(s.who, 93, 78, 886, 112, 54, '#b7e8ca', 600, true);
      group(92, 223, -0.035, 1, () => {
        words(t, 0, 0, 902, 461, 146, '#fffde1', 800, true);
        path('M14 487 Q500 460 892 484 M91 508 L783 495', '#ffdc66', 9);
      });
      words(i ? s.save : s.good, 99, 779, 882, 428, 74, '#ffeb94', 700, true);
      rect(81, 1339, 147, 29, '#fff5d4', 14);
      rect(245, 1340, 89, 26, '#ef9775', 13);
      rect(749, 1286, 212, 81, '#cc905d', 13);
      rect(752, 1343, 206, 22, '#543f3d', 7);
    } else if (s.theme === 'fieldnote') {
      rect(0, 0, 1080, 1440, '#ffebb5');
      for (let j = 0; j < 16; j++) rect(0, 55 + 86 * j, 1080, 4, '#e5bb773a');
      group(61, 112, -0.026, 1, () => {
        rect(13, 16, 942, 1156, '#c99e69', 36);
        rect(0, 0, 942, 1156, '#fffcf0', 33);
        rect(365, -31, 203, 71, '#69a39c', 13);
        rect(433, -68, 72, 63, '#45837e', 30);
        words(s.who, 42, 68, 850, 112, 64, green, 900, true);
        words(t, 49, 183, 848, 389, 119, '#72311f', 900, true, true);
        for (let j = 0; j < 3; j++) {
          rect(43, 610 + 152 * j, 860, 130, ['#ffeadf', '#e0f2e2', '#dcecff'][j], 28);
          words('✓', 71, 610 + 152 * j, 78, 130, 66, ['#ac3412', '#138749', '#1c62b4'][j]);
          words(steps[j], 153, 614 + 152 * j, 727, 119, 44, blue);
        }
      });
      cat(862, 1289, 0.95, 0.09);
      words(i ? '留一张填空卡给自己' : '先试一遍，再看示例', 82, 1281, 655, 94, 51, '#603324');
    } else {
      rect(0, 0, 1080, 1440, '#e2f6ff');
      for (let j = 0; j < 20; j++) dot(j * 59, 0, 49, white);
      sticker(s.who, 57, 71, 576, blue);
      star(913, 111, 56, '#ffbd22');
      words(t, 55, 167, 960, 292, 105, blue, 900, true);
      // Three visible layers and an independent example, not decorative tags.
      for (let j = 0; j < 3; j++) {
        const y = 489 + 170 * j,
          bg = ['#ffbf4a', '#8fd998', '#ff9979'][j];
        rect(64, y + 9, 948, 150, blue, 48);
        rect(64, y, 948, 148, bg, 48, blue, 4);
        dot(147, y + 75, 47, white);
        words(String(j + 1), 99, y + 25, 96, 103, 59, blue, 900, true);
        words(steps[j], 225, y + 7, 745, 134, 48, blue);
      }
      rect(64, 1025, 948, 360, white, 38, blue, 4);
      sticker('照着试一遍', 102, 994, 304, blue);
      words(s.save, 105, 1090, 872, 255, 57, blue);
    }
  }
  function still(id) {
    if (
      ['layers', 'blackboard', 'fieldnote', 'circle', 'showcase'].includes(s.theme) &&
      ['A', 'B'].includes(id)
    )
      return learning(id === 'B');
    if (s.theme === 'layers' && id === '02') {
      base(1440, s.who, '02 / 06');
      words('先试一道题', 72, 160, 938, 207, 105);
      panel(76, 406, 924, 374, '先判断，哪里容易出错？', s.bad);
      panel(76, 830, 924, 401, '对照答案，找出变化', s.good, '#107553');
      foot('遮住下半页，先写自己的答案');
      return;
    }
    if (s.theme === 'blackboard' && id === '03') {
      base(1440, s.who, '03 / 06');
      words('轮到你来讲', 72, 160, 938, 207, 109);
      list(76, 413, 920, 264);
      foot('用自己的例子把这三步连起来');
      return;
    }
    if (s.theme === 'fieldnote' && id === '04') {
      base(1440, s.who, '04 / 06');
      words('用之前，先检查', 72, 160, 938, 207, 99);
      panel(76, 400, 924, 370, '条件不够时', s.tip);
      panel(76, 830, 924, 384, '和同伴交叉检查', s.share);
      foot('下一页是自测题');
      return;
    }
    if (fresh && (id === 'A' || id === 'B')) return feature(+(id === 'B'));
    let i = ['A', 'B', '02', '03', '04', '05', '06'].indexOf(id);
    if (i < 0) throw Error('page');
    base(1440, s.who, '0' + Math.max(1, i) + ' / 06');
    if (i < 2) {
      const title = i ? f.b : f.a;
      if (bold) {
        rect(0, 157, 1080, 431, ink);
        words(title, 72, 164, 938, 413, 138, white, 900, true);
      } else words(title, 75, 159, 938, 426, 135, ink, 900, false, true);
      const t = i ? s.save : s.bad;
      if (simple) {
        list(76, 649, 923, 207);
        star(937, 595, 36);
      } else {
        group(83, 686, -0.034, 1, () => {
          paperCard(0, 0, 899, 425);
          sticker(i ? '课后练习' : '常见误区', 46, 47, 226, i ? ink : red);
          words(t, 46, 145, 805, 243, 60, ink, 700);
          if (!i)
            path(demo ? 'M46 230 L172 219 M48 240 L170 229' : 'M41 375 Q236 356 592 372', red, 8);
        });
        cat(819, 665, 1.08, 0.12);
        star(636, 629, 40);
        star(961, 543, 27);
        words(
          i ? '留给下次动笔的自己' : '换个做法，往后看  →',
          82,
          1140,
          925,
          141,
          58,
          red,
          800,
          true,
        );
      }
      foot(i ? s.share : '这一步，最容易错');
      return;
    }
    if (i === 2) {
      words('同一件事，两种做法', 76, 154, 942, 198, 90, ink, 850, false, true);
      paperCard(76, 410, 916, 257);
      sticker('误区', 116, 374, 176, red);
      words(s.bad, 123, 453, 831, 180, 59, mid, 650);
      path('M826 637 Q992 673 897 781 L887 735 M897 781 L949 755', red, 10);
      rect(77, 793, 919, 448, ink, 24);
      sticker('解析', 113, 757, 178, sun, ink);
      words(s.good, 123, 838, 831, 353, 55, white, 750);
      foot('看一遍：到底改了哪个动作？');
    } else if (i === 3) {
      words('照着做这三步', 76, 175, 815, 196, 105, ink, 900, false, true);
      list(76, 416, 920, 259);
      star(943, 235, 46);
      words('完成一项，打一个勾。', 82, 1193, 916, 83, 39, red);
      foot('下次遇到同样的问题，逐条对照');
    } else if (i === 4) {
      words('容易漏掉的细节', 76, 163, 940, 207, 110);
      rect(75, 414, 927, 398, ink, 25);
      words(s.tip, 123, 440, 831, 343, 72, white);
      cat(830, 921, 1.07, 0.08);
      sticker('互查任务', 80, 891, 230, red);
      words(s.share, 81, 1016, 910, 220, 55, ink, 750, false, true);
      foot('下一页是单独保存的自测题');
    } else if (i === 5) {
      words('换道题考考你', 77, 160, 938, 197, 110, ink, 900, false, true);
      group(76, 429, -0.017, 1, () => {
        paperCard(0, 0, 910, 585);
        rect(335, -29, 238, 60, '#f7c842d9');
        words(s.save, 50, 54, 811, 486, 68);
      });
      words(s.hint, 83, 1050, 914, 213, 51, red);
      foot('算好再翻页，下一页有答案');
    } else {
      words('回看课堂例题', 77, 150, 929, 218, 84);
      paperCard(76, 380, 920, 497);
      if (images[0]) photo(0, 99, 394, 871, 468);
      else words(f.what, 115, 395, 827, 458, 62);
      words('自测答案　' + f.how, 76, 906, 670, 175, 47);
      words(f.limit, 76, 1095, 670, 178, 43, red, 700);
      if (qr) qr(g, 790, 980, 198);
      foot('湖南向唯科技有限公司');
    }
  }
  still(id);
}
