#!/usr/bin/env node
// Build the local H1 evidence attachment. Never upload or overwrite it.
import fs from 'node:fs';
import path from 'node:path';
import { deflateRawSync } from 'node:zlib';

const MEMBERS = ['README.md', 'stale-en.json', 'candidate.patch', 'receipt.md', 'LICENSE-upstream.txt'];
const SIGNALS = [/AP_DEMO_KEY_[A-Za-z0-9_-]{12,}/, /authorization\s*:\s*bearer\s+[^\s\x60]+/i];

const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let crc = index;
  for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  return crc >>> 0;
});
function crc32(data) {
  let crc = 0xffffffff;
  for (const byte of data) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}

function zip(payload) {
  const local = [], central = [];
  let offset = 0, centralSize = 0;
  for (const [name, data] of payload) {
    const nameBytes = Buffer.from(name, 'utf8');
    const compressed = deflateRawSync(data);
    const crc = crc32(data);
    // PKZIP 2.0, raw deflate, UTF-8 names, fixed valid DOS date (1980-01-01).
    // Sizes and CRC are known up front, so no data descriptor is necessary.
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(0x0800, 6);
    header.writeUInt16LE(8, 8);
    header.writeUInt16LE(0x0021, 12);
    header.writeUInt32LE(crc, 14);
    header.writeUInt32LE(compressed.length, 18);
    header.writeUInt32LE(data.length, 22);
    header.writeUInt16LE(nameBytes.length, 26);
    local.push(header, nameBytes, compressed);

    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(20, 4); // made by MS-DOS, PKZIP 2.0
    header.copy(entry, 6, 4, 30); // version needed through extra length
    entry.writeUInt32LE(offset, 42);
    central.push(entry, nameBytes);
    offset += header.length + nameBytes.length + compressed.length;
    centralSize += entry.length + nameBytes.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(payload.size, 8);
  end.writeUInt16LE(payload.size, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, ...central, end]);
}

function exportReplay(source, target) {
  const root = fs.realpathSync(source);
  const names = fs.readdirSync(root);
  const payload = new Map();
  for (const name of MEMBERS) {
    const file = path.join(root, name);
    if (!names.includes(name) || !fs.lstatSync(file).isFile() ||
        path.dirname(fs.realpathSync(file)) !== root) {
      throw new Error(name + ': 缺少本地普通文件；请检查候选材料');
    }
    const data = fs.readFileSync(file);
    let content;
    try { content = new TextDecoder('utf-8', { fatal: true }).decode(data); }
    catch { throw new Error(name + ': 只接收经审阅的 UTF-8 文本'); }
    const matches = SIGNALS.map(pattern => pattern.exec(content)).filter(Boolean);
    if (matches.length) {
      const first = Math.min(...matches.map(match => match.index));
      const line = content.slice(0, first).split('\n').length;
      throw new Error(name + ':' + line + ': 请用合成值替换凭据并重新导出');
    }
    payload.set(name, data);
  }
  // Archive the exact bytes inspected above; never re-read the mutable source.
  fs.writeFileSync(target, zip(payload), { flag: 'wx' });
}

try {
  const args = process.argv.slice(2);
  if (args.length !== 2) throw new Error('用法: node acceptance/export-replay.mjs <source> <new_zip>');
  exportReplay(...args);
} catch (error) {
  if (error.code === 'EEXIST') console.error('目标附件已存在；请选择新的输出文件');
  else if (error.code) console.error('无法读取候选或写入附件；请检查输入目录、输出目录和权限');
  else console.error(error.message);
  process.exitCode = 1;
}
