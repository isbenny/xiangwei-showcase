// Screen and MP4 use exactly the same 1080 × 1920 scene compositor.
import { captionLines } from './story.mjs';
const tau = 2 * Math.PI,
  clamp = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => 1 - (1 - clamp(x)) ** 3;
const rnd = (i) => Math.abs(Math.sin(i * 188.132 + 11) * 1234.32) % 1;
const pal = {
  night: ['#0a1232', '#192f55', '#6ae7ea', '#ffd683'],
  jade: ['#052c31', '#086362', '#7cf7ce', '#ffe28a'],
  ink: ['#0a1425', '#1d3659', '#9fd7ff', '#ffd595'],
};
export function painter(g) {
  const box = (x, y, w, h, c, r = 0) => {
    g.fillStyle = c;
    if (!r) g.fillRect(x, y, w, h);
    else {
      g.beginPath();
      g.roundRect(x, y, w, h, Math.min(r, h / 2, w / 2));
      g.fill();
    }
  };
  const dot = (x, y, r, c, ry = r) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, r, ry, 0, 0, tau);
    g.fill();
  };
  const path = (pts, c, w = 0) => {
    g.beginPath();
    for (let i = 0; i < pts.length; i += 2)
      if (i === 0) g.moveTo(pts[i], pts[i + 1]);
      else g.lineTo(pts[i], pts[i + 1]);
    if (w) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke();
    } else {
      g.closePath();
      g.fillStyle = c;
      g.fill();
    }
  };
  function text(s, x, y, size, c = '#fff', align = 'left', max = 950, weight = 750) {
    g.font =
      weight + ' ' + size + 'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Heiti SC",sans-serif';
    g.fillStyle = c;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillText(s, x, y, max);
  }
  function grad(y, h, ...colors) {
    const l = g.createLinearGradient(0, y, 0, y + h);
    colors.forEach((c, i) => l.addColorStop(i / (colors.length - 1), c));
    return l;
  }
  function glow(x, y, r, c) {
    const l = g.createRadialGradient(x, y, 0, x, y, r);
    l.addColorStop(0, c);
    l.addColorStop(1, c.slice(0, 7) + '00');
    dot(x, y, r, l);
  }
  const group = (x, y, fn, scale = 1, rot = 0) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(scale, scale);
    fn();
    g.restore();
  };
  function photo(v, x, y, w, h, contain = false) {
    const a = v.videoWidth || v.naturalWidth || v.width,
      b = v.videoHeight || v.naturalHeight || v.height;
    if (!a || !b || v.readyState < 2) return;
    const k = (contain ? Math.min : Math.max)(w / a, h / b);
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.drawImage(v, x + (w - a * k) / 2, y + (h - b * k) / 2, a * k, b * k);
    g.restore();
  }
  // Axial projection of the 94 mm stepped shaft and its separate 26 mm sleeve.
  function bench(t, n) {
    const light = ['#337ffc', '#1299aa', '#546da9'][n];
    glow(780 + 90 * Math.sin(t * 0.7), 760, 675, light + '44');
    for (let j = 0; j < 23; j++) {
      path([j * 60, 470, j * 60, 1250], '#a1ddff0e', 2);
      if (j < 14) path([0, 470 + j * 60, 1080, 470 + j * 60], '#a1ddff0e', 2);
    }
  }
  function hint(n, caption) {
    if (n === 5) return;
    const left = showLeft ? 386 : 75;
    box(left, 1296, 7, 92, '#ffd287');
    text(caption, left + 33, 1343, 44, '#f2f9ff', 'left', 550, 650);
  }
  function assembly(t, p, n) {
    bench(t, 0);
    const q = 0.445,
      r = 10.65,
      L = 9.52,
      blue = '#7beaff',
      gold = '#ffd08b';
    const gap =
      n === 0
        ? 145 + 140 * Math.sin(t * 2.3)
        : n === 1
          ? 390 - 75 * ease(p * 1.4)
          : n === 2
            ? 156 + 116 * Math.sin(t * 2.2)
            : n === 3
              ? 307 * (1 - ease((p - 0.32) * 1.65))
              : 0;
    const ringX = 14 * L + gap,
      ringW = 26 * L;
    const steel = ['#7489a6', '#dbe7ef', '#95aac2', '#fff', '#8495a9', '#455975', '#2a3d5a', '#99a9c0'];
    const brass = ['#854321', '#df852c', '#ffbd57', '#ffdf92', '#e59434', '#ac571c', '#753110', '#de8632'];
    function cylinder(x, width, rad, colors, cap, edge = '#d9eeff') {
      const paint = grad(-rad, 2 * rad, ...colors);
      dot(x, 0, q * rad, paint, rad);
      box(x, -rad, width, 2 * rad, paint);
      dot(x + width, 0, q * rad, edge, rad);
      dot(x + width, 0, q * rad - 3, cap, rad - 3);
      path([x, -rad, x + width, -rad], '#ffffff97', 2);
    }
    const ext = 94 * L,
      D = 10 * r;
    const front = ringX + ringW;
    group(
      149,
      724 + Math.sin(t * 0.84) * 8,
      () => {
        const active = n === 3 && gap > 9;
        cylinder(0, 14 * L, 20 * r, steel, active ? '#2ab1cf' : '#657995');
        cylinder(14 * L, 80 * L, D, steel, '#91a4bd');
        if (n === 1) {
          box(14 * L, -D, gap, D * 2, '#41caff77');
          dot(ringX, 0, 16 * r * q + 6, blue, 16 * r + 5);
        }
        cylinder(ringX, ringW, 16 * r, brass, grad(-170, 340, '#ffde99', '#d97a29', '#ad571f'), '#ffd9a1');
        if (active) {
          dot(ringX, 0, q * 16 * r, gold, 16 * r);
          dot(ringX, 0, q * 16 * r - 5, '#d68d3d', 16 * r - 6);
          cylinder(ringX, ringW, 16 * r, brass, '#d48635', '#ffe0a5');
        }
        dot(front, 0, D * q + 6, n === 1 ? blue : '#663312', D + 6);
        cylinder(front, ext - front, D, steel, grad(-D, 2 * D, '#c4d3e5', '#6b8099'));
        dot(ext, 0, 5, '#293e54', 10);
        const angle = n >= 2 ? t * 2.12 : 1.3;
        dot(front + 132 * q * Math.cos(angle), 132 * Math.sin(angle), 9, '#fffbea', 11);
        g.setLineDash([30, 12, 6, 12]);
        path([-98, 0, ext + 97, 0], blue, 3);
        g.setLineDash([]);
        if (n <= 2) {
          const a = ringX + ringW / 2;
          path([a - 136, -222, a + 136, -222], gold, 6);
          path([a - 110, -240, a - 139, -222, a - 110, -204], gold, 6);
          path([a + 110, -240, a + 139, -222, a + 110, -204], gold, 6);
        }
        if (n === 3) {
          for (const [x, v] of [
            [14 * L, 1],
            [ringX, -1],
          ]) {
            path([x + v * 60, -244, x, -184], blue, 5);
            dot(x, -184, 8, blue);
          }
        }
        if (n >= 2 && n !== 3) {
          const a = front + 22;
          g.strokeStyle = gold;
          g.lineWidth = 6;
          g.beginPath();
          g.ellipse(a, 0, 100, 223, 0, -1.38, 1.29);
          g.stroke();
          path([a + 47, 187, a + 26, 217, a + 75, 218], gold);
        }
      },
      0.928,
      0.29,
    );
    const labels = [
      '轴向滑动',
      '外圆  /  内孔',
      '移动  +  转动',
      '端面  /  轴肩',
      '仅保留转动',
      'STEP 练习件',
    ];
    text(labels[n], 82, 1156, 40, gold);
    text((n < 3 ? '02' : n === 3 && gap > 3 ? '02' : '01') + '  DOF', 982, 1156, 36, blue, 'right');
    hint(
      n,
      [
        '同心后，试着拖动',
        '同心配合 · 未锁定旋转',
        '剩余 2 个自由度',
        '新增 1 个重合配合',
        '剩余 1 个自由度',
      ][n],
    );
  }
  function drawing(t, p, n) {
    bench(t, 1);
    const navy = '#152e42',
      ink = '#365977',
      red = '#c24227',
      green = '#00766c';
    box(58, 485, 964, 730, '#eef5f6', 14);
    text('XW–012    /    安装板', 99, 538, 31, navy);
    text('平面示意     mm', 974, 538, 28, ink, 'right');
    const x = 199,
      y = 1094,
      u = 5.35,
      w = u * 120,
      h = u * 80;
    const offset = n === 2 ? (11 * (1 - Math.cos(p * tau))) / 2 : 0;
    const col = [x + (15 + offset) * u, x + (105 - offset) * u],
      row = [y - 15 * u, y - 65 * u];
    const dim = (a, b, c, d, label, color) => {
      const horiz = b === d;
      group(
        a,
        b,
        () => {
          const len = horiz ? c - a : b - d;
          path([0, 0, len, 0], color, 2.4);
          path([0, 0, 14, -5, 14, 5], color);
          path([len, 0, len - 14, -5, len - 14, 5], color);
          text(label, len / 2, -24, 30, color, 'center', Math.max(len, 72));
        },
        1,
        horiz ? 0 : -Math.PI / 2,
      );
    };
    box(x, y - h, w, h, '#fff');
    g.strokeStyle = navy;
    g.lineWidth = 4;
    g.strokeRect(x, y - h, w, h);
    if (n < 3) {
      for (const k of [x, x + w]) path([k, y + 7, k, y + 76], ink, 2);
      dim(x, y + 58, x + w, y + 58, '120', ink);
      for (const k of [y, y - h]) path([x - 8, k, x - 94, k], ink, 2);
      dim(x - 65, y, x - 65, y - h, '80', ink);
    }
    for (const a of col)
      for (const b of row) {
        dot(a, b, 4 * u + 2, navy);
        dot(a, b, 4 * u - 1, '#eef5f6');
        path([a - 37, b, a + 37, b], ink, 1.8);
        path([a, b - 37, a, b + 37], ink, 1.8);
        if (n === 0 || n === 2) {
          g.beginPath();
          g.arc(a, b, 41 + 4 * Math.sin(t * 4), 0, tau);
          g.strokeStyle = red;
          g.lineWidth = 3.5;
          g.stroke();
        }
      }
    const a = col[1],
      b = row[1];
    path([a + 15, b - 15, a + 129, 620, 977, 620], navy, 2.3);
    path([a + 15, b - 15, a + 21, b - 32, a + 31, b - 22], navy);
    text('4 × Ø8 通孔', 976, 594, 29, navy, 'right');
    if (n <= 2)
      text(
        n === 1 ? '外形尺寸 + 孔径' : '孔心坐标  ？',
        x + w / 2,
        y - h / 2,
        46,
        n === 1 ? green : red,
        'center',
        490,
      );
    if (n >= 3) {
      const c = n === 3 ? red : ink;
      for (const [j, xx] of col.entries()) {
        if (n === 3 && p < j * 0.32) continue;
        const yy = y + 52 + 43 * j;
        path([x, y + 5, x, yy + 8], c, 2);
        path([xx, row[0] + 32, xx, yy + 8], c, 2);
        dim(x, yy, xx, yy, ['15', '105'][j], c);
      }
      path([x, y - h, x, y], c, 5);
      if (n >= 4) {
        for (const [j, yy] of row.entries()) {
          if (n === 4 && p < j * 0.35) continue;
          const xx = x - 48 - 46 * j;
          path([x - 7, y, xx - 7, y], green, 2);
          path([col[0] - 34, yy, xx - 7, yy], green, 2);
          dim(xx, y, xx, yy, ['15', '65'][j], green);
        }
        path([x, y, x + w, y], green, 5);
      }
      text(
        n === 3 ? 'X   15  /  105' : n === 4 ? 'Y   15  /  65' : '核对孔心坐标',
        x + w / 2,
        y - h / 2,
        41,
        n === 3 ? red : green,
        'center',
      );
    }
    hint(n, ['缺少孔的位置尺寸', '尺寸单位 · 毫米', '不同孔距，同样孔径', '从左侧边量取', '从底边量取'][n]);
  }
  function bom(t, p, n) {
    bench(t, 2);
    const gold = '#ffd490',
      light = '#94dbff';
    const fixture = (x, y, k, active) => {
      group(
        x,
        y,
        () => {
          box(-133, -80, 266, 173, '#3a526e', 14);
          box(-133, -80, 266, 160, active ? '#dceaff' : '#6d84a1', 14);
          box(-83, -56, 166, 112, active ? '#7b9abc' : '#536b89', 11);
          box(-73, -45, 146, 92, '#1c3553', 7);
          for (const a of [-106, 106])
            for (const b of [-53, 53]) {
              dot(a, b, 18, '#203550');
              dot(a, b, 14, active ? gold : '#a3b5c9');
              const pts = [];
              for (let z = 0; z < 6; z++)
                pts.push(a + 8 * Math.cos((z * tau) / 6), b + 8 * Math.sin((z * tau) / 6));
              path(pts, '#4c4132');
            }
        },
        k,
      );
    };
    for (let j = 0; j < 3; j++) {
      const x = 230 + j * 310,
        on = n > 2 || (n === 0 && p > 0.12 * j) || j === 0;
      box(x - 147, 524, 294, 518, on ? '#344f7280' : '#26344888', 19);
      text('工位  0' + (j + 1), x, 585, 36, on ? light : '#8d9cb3', 'center');
      for (let k = 0; k < 2; k++) {
        const active = on && !(n === 1 && k === 1);
        fixture(x, 728 + 196 * k, 0.91 + (active ? 0.055 * Math.sin(t * 4 - j) : 0), active);
      }
    }
    const lines = [
      '4   →   24  ？',
      '每套夹具  ×  4',
      '2  ×  4   =   8',
      '3  ×  2  ×  4   =   24',
      '已汇总   24  颗',
      '24  +  4   =   ？',
    ];
    text(lines[n], 540, 1156, 74, gold, 'center', 935);
    hint(n, ['单套用量  /  整机用量', '按一种规格统计', '每座工位 8 颗', '整机装配 24 颗', '备件另列'][n]);
  }

  function face(t, x, y, r, voice, amp, img) {
    group(
      x,
      y,
      () => {
        const ink = '#282239',
          skin = '#ffd1a9',
          f = voice === 'f',
          tilt = 0.035 * Math.sin(4 * t);
        dot(0, 0, 142, '#fcfaff');
        g.save();
        g.beginPath();
        g.arc(0, 0, 135, 0, tau);
        g.clip();
        if (img) photo(img, -135, -135, 270, 270);
        else {
          box(-140, -140, 280, 280, grad(-140, 280, '#e5f3fb', '#92a7c1'));
          if (f) dot(0, -3, 96, ink, 129);
          dot(0, 150, 118, '#fff9ee', 85);
          path(
            [-67, 73, 0, 123, 68, 73, 116, 100, 128, 159, -120, 159, -114, 100],
            f ? '#436cb8' : '#155553',
          );
          box(-23, 38, 46, 56, skin, 15);
          group(
            0,
            -10 + 2 * Math.sin(t * 4),
            () => {
              dot(0, -22, 88, ink, 85);
              dot(-76, 2, 14, skin, 19);
              dot(76, 2, 14, skin, 19);
              dot(0, -7, 74, skin, 88);
              dot(-34, -76, 52, ink, 30);
              dot(42, -70, 41, ink, 35);
              for (const side of [-1, 1]) {
                const k = side * 33;
                dot(k, 0, 5, ink, t % 3.7 < 0.115 ? 1 : 6);
                path([k - 11, -20, k, -24, k + 11, -21], ink, 4);

                if (!f) {
                  g.beginPath();
                  g.arc(k, 1, 26, 0, tau);
                  g.lineWidth = 4;
                  g.strokeStyle = ink;
                  g.stroke();
                  path([-7, 0, 7, 0], ink, 4);
                }
              }
              path([-3, 7, -6, 16, 2, 16], '#d98862', 3);
              dot(0, 41, 18, '#702f38', 3 + amp * 13);
              if (amp > 0.31) dot(0, 42 + amp * 7, 11, '#ff877b', amp * 5);
            },
            1,
            tilt,
          );
        }
        g.restore();
      },
      r / 140,
    );
  }
  function title(s, y, color, scale = 1) {
    const lines = (s.includes('，') ? s.split('，') : captionLines(s, 9)).slice(0, 2);
    for (const [n, line] of lines.entries())
      text(
        line,
        70,
        y + n * 116,
        Math.min(113, 930 / line.length) * scale,
        n ? color : '#fff',
        'left',
        928,
        850,
      );
  }
  function words(s, t, p, tone) {
    const all = captionLines(s.text || s.title, 10);
    const index = Math.min(all.length - 1, Math.floor(p * all.length)),
      offset = 5 * Math.floor(index / 5);
    const lines = all.slice(offset, offset + 5);
    const active = index - offset;
    for (let i = 0; i < lines.length; i++) {
      const y = 894 + (i - (lines.length - 1) / 2) * 113;
      g.globalAlpha = i === active ? 1 : 0.62;
      text(
        lines[i],
        540,
        y,
        Math.min(89, 900 / lines[i].length) + (active === i ? 4 : 0),
        active === i ? tone : '#fff',
        'center',
        940,
      );
    }
    g.globalAlpha = 1;
  }
  let showLeft = false;
  function render(project, time, amp = 0) {
    const { shots, settings: v } = project,
      shot = shots.find((s) => time < s.to) || shots.at(-1),
      i = shot.index,
      local = time - shot.from,
      f = clamp(local / shot.duration),
      end = i === shots.length - 1;
    const [bg, mid, a, b] = pal[v.theme],
      last = shots.at(-1).to;
    g.save();
    g.scale(g.canvas.width / 1080, g.canvas.height / 1920);
    g.lineJoin = g.lineCap = 'round';
    box(0, 0, 1080, 1920, grad(0, 1920, bg, mid, bg));
    showLeft = v.host === 'left' || (v.host === 'auto' && i % 2 === 1 && !end);
    if (shot.art === 'assembly') assembly(time, f, i);
    else if (shot.art === 'drawing') drawing(time, f, i);
    else if (shot.art === 'bom') bom(time, f, i);
    else if (shot.slide != null && project.slides[shot.slide]?.img) {
      const img = project.slides[shot.slide].img;
      box(45, 532, 990, 802, '#fff', 24);
      photo(img, 65, 552, 950, 762, true);
    } else if (shot.source && project.video && project.recording) {
      const video = project.video;
      const vert = video.videoHeight >= video.videoWidth;
      if (vert) photo(video, 0, 0, 1080, 1920);
      else {
        photo(video, 0, 557, 1080, 740, true);
        box(0, 1284, 1080, 4, a);
      }
    } else {
      glow(810 + 100 * Math.sin(time), 753, 591, a + '30');
      for (let j = 0; j < 11; j++) {
        g.beginPath();
        g.arc(924, 995, 305 + j * 53 + 15 * Math.cos(time + j * 0.2), 0, tau);
        g.strokeStyle = a + '1b';
        g.lineWidth = 2;
        g.stroke();
      }
      if (shot.source && !shot.text) {
        for (let j = 0; j < 60; j++) {
          const h = 24 + amp * 365 * (0.23 + 0.77 * Math.abs(Math.sin(j * 0.17 + time * 3)));
          box(89 + j * 15, 920 - h / 2, 8, h, a, 4);
        }
      } else words(shot, time, f, a);
    }
    box(0, 0, 1080, 500, grad(0, 500, '#020a1bbe', '#020a1b00'));
    box(0, 1240, 1080, 680, grad(1240, 650, '#05102900', '#051029da', '#050e22'));
    const enter = ease(local / 0.4);
    group(0, (1 - enter) * 39, () => {
      text(v.brand || '向唯课堂', 74, 119, 37, '#f0f4ff', 'left', 435);
      text(project.subject, 1002, 119, 33, a, 'right', 410, 550);
      title(i === 0 ? project.title : shot.title, 270, b);
    });
    if (end) {
      box(72, 1372, 533, 90, b, 46);
      text(v.call || '点进主页 · 试听课程', 338, 1417, 38, '#101d32', 'center', 479);
    }
    const teacher = project.teacher || (!project.recording && shot.source && project.video);
    const corner = v.host === 'left' || (v.host === 'auto' && i % 2 === 1 && !end);
    if (v.host !== 'off' && (!shot.source || !project.recording || project.teacher)) {
      face(time, corner ? 208 : 882, end && corner ? 1170 : 1362, 119, v.voice, amp, teacher);
    }
    const sub = project.captions.find((c) => time >= c.start && time < c.end);
    if (v.caption && sub) {
      const size = Math.min(66, 934 / sub.line.length);
      g.font = 'bold ' + size + 'px "PingFang SC","Microsoft YaHei","Heiti SC",sans-serif';
      const width = Math.min(996, g.measureText(sub.line).width + 72);
      box((1080 - width) / 2, 1546, width, 121, '#030819d6', 24);
      text(sub.line, 540, 1606, size, end ? b : '#fff', 'center', 936, 750);
    }
    box(77, 1750, 926, 6, '#ffffff44', 3);
    box(77, 1750, Math.max(1, (926 * time) / last), 6, a, 3);
    text(
      String(i + 1).padStart(2, '0') + '   /   ' + String(shots.length).padStart(2, '0'),
      77,
      1809,
      28,
      '#ffffffcb',
      'left',
      190,
      550,
    );
    text(project.credit, 1002, 1809, 26, '#ffffffba', 'right', 650, 450);
    if (i && local < 0.3) {
      const k = local / 0.3;
      box(0, 0, 1080 * (1 - ease(k)), 1920, mid);
      box(1080 * (1 - ease(k)), 0, 19 * (1 - k), 1920, a);
    }
    g.restore();
  }
  return render;
}
