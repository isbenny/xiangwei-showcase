// Adapted from isbenny/benny-skills, MIT. See NOTICE.txt
'use strict';
// ZIP32, stored entries. Names are generated locally; never use document titles as paths.
function lessonZip(slides) {
  const enc = new TextEncoder(),
    files = [],
    index = [];
  const u16 = (x) => [x & 255, (x >>> 8) & 255],
    u32 = (x) => [...u16(x), ...u16(x >>> 16)];
  function crc(bytes) {
    let value = -1;
    for (const byte of bytes) {
      value ^= byte;
      for (let i = 0; i < 8; i++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
    }
    return ~value;
  }
  let offset = 0,
    total = 0;
  slides.forEach(({ data, file }, i) => {
    const bytes = typeof data === 'string' ? enc.encode(data) : data,
      name = enc.encode(file);
    const record = [
      20,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      33,
      0,
      ...u32(crc(bytes)),
      ...u32(bytes.length),
      ...u32(bytes.length),
      ...u16(name.length),
      0,
      0,
    ];
    const header = Uint8Array.from([80, 75, 3, 4, ...record, ...name]);
    const entry = Uint8Array.from([
      80,
      75,
      1,
      2,
      20,
      0,
      ...record,
      ...Array(10).fill(0),
      ...u32(offset),
      ...name,
    ]);
    files.push(header, bytes);
    index.push(entry);
    total += entry.length;
    offset += header.length + bytes.length;
  });
  return new Blob(
    [
      ...files,
      ...index,
      Uint8Array.from([
        80,
        75,
        5,
        6,
        0,
        0,
        0,
        0,
        ...u16(slides.length),
        ...u16(slides.length),
        ...u32(total),
        ...u32(offset),
        0,
        0,
      ]),
    ],
    { type: 'application/zip' },
  );
}
if (typeof module !== 'undefined') module.exports = lessonZip;
