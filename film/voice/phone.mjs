import { pinyin } from '../vendor/pinyin.mjs';
const digits = '零一二三四五六七八九';
function number(n) {
  if (n.length > 4 || n[0] === '0') return [...n].map((x) => digits[x]).join('');
  let s = '',
    zero = false;
  for (let i = 0; i < n.length; i++) {
    const x = +n[i],
      place = n.length - i - 1;
    if (x) {
      if (zero) s += '零';
      s += (x === 1 && place === 1 && !s ? '' : digits[x]) + ' 十百千'[place].trim();
      zero = false;
    } else if (s) zero = true;
  }
  return s;
}
export function speakText(s) {
  return s
    .normalize('NFKC')
    .replace(/(\d+(?:\.\d+)?)%/g, '百分之$1')
    .replace(/\.(\d+)/g, (_, n) => '点' + [...n].map((i) => digits[i]).join(''))
    .replace(/\d+/g, number)
    .replaceAll('×', '乘以')
    .replaceAll('÷', '除以')
    .replaceAll('=', '等于')
    .replaceAll('+', '加')
    .replaceAll('-', '减')
    .replaceAll('²', '平方')
    .replaceAll('。', '.')
    .replace(/[、，；：\n]/g, ',')
    .replace(/[“”「」‘’《》"'()\s]/g, '');
}
export function phonemes(s, { dict, tokens }) {
  let text = speakText(s);
  const alpha =
    '诶 必 西 地 衣 艾弗 鸡 诶尺 爱 杰 开 艾欧 艾姆 恩 欧 批 丘 阿尔 艾斯 踢 优 维 达不溜 艾克斯 歪 贼'.split(
      ' ',
    );
  text = text.replace(/[a-z]/gi, (c) => alpha[c.toUpperCase().charCodeAt(0) - 65]);
  const py = pinyin(text, { type: 'array', toneType: 'num' });
  for (const m of text.matchAll(/长一百|长度|时长|擅长|长宽/g)) py[m.index + m[0].indexOf('长')] = 'chang2';
  for (const m of text.matchAll(/行号|第一行|下一行|列和行|行列|每行|各行|所在行|一行/g))
    py[m.index + m[0].indexOf('行')] = 'hang2';
  for (const m of text.matchAll(/重复|去重|查重/g)) py[m.index + m[0].indexOf('重')] = 'chong2';
  for (const m of text.matchAll(/重合/g)) py[m.index] = 'chong2';
  for (const m of text.matchAll(/公差/g)) py[m.index + 1] = 'cha1';
  for (const m of text.matchAll(/转动|转一|能转|止转|绕轴转/g)) py[m.index + m[0].indexOf('转')] = 'zhuan4';
  for (const m of text.matchAll(/夹具/g)) py[m.index] = 'jia1';
  for (const m of text.matchAll(/丝杠/g)) py[m.index + 1] = 'gang4';
  for (const m of text.matchAll(/长跨|长距|长轴/g)) py[m.index] = 'chang2';
  let list = [];
  for (let i = 0; i < py.length; i++) {
    const p = py[i],
      m = p.match(/^([a-zü]+)([0-5])$/);
    if (!m) {
      if (tokens[p] && ',.?!:;'.includes(p)) list.push(tokens[p]);
      continue;
    }
    const b = dict[m[1]];
    if (!b) throw Error('有字词无法配音，请用常用汉字替换「' + text[i] + '」。');
    const tone = m[2] === '3' && py[i + 1]?.endsWith('3') ? '2' : m[2] === '0' ? '5' : m[2];
    list.push(...[...b].map((phone) => tokens[phone]), tokens[tone]);
  }
  if (!list.length || list.some((x) => x === undefined) || list.length > 500)
    throw Error('请将这段改为简短的中文口播。');
  if (![3, 4, 5, 6].includes(list.at(-1))) list.push(4);
  return [0, ...list, 0];
}
