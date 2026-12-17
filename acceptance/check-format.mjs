#!/usr/bin/env node
// Offline author-side preflight for the six-skill EN/ZH bundles.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json';
const EXPECTED_SKILL_COUNT = 6;
const MAX_SKILL_BYTES = 3000;
const CANONICAL_SKILLS = [
  'build-regression-gate',
  'curate-project-memory',
  'gate-spec-merge',
  'scope-change',
  'trace-subsystem',
  'verify-change',
];
const EN_LEGEND = 'Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.';
const ZH_LEGEND = '规范用语：必须／不得＝硬要求；宜／不宜＝无正当理由须遵守的推荐；可＝仅表许可；步骤内祈使句＝进入该分支后即须执行的动作。';
const NORMATIVE_SECTION = /^(?:authority\b|.*redline|steps\b|先看权限|权限与停手|执行步骤)/i;
const BANNED_HEDGES = [
  /按需阅读|按需参考|按需使用|尽量|优先(?!级|顺序)|酌情|视情况|可记入|可在当次修复提交中记入/g,
  /\b(?:as needed|try to|preferably|if possible)\b/gi,
];

const repository = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const own = (v, k) => Object.hasOwn(v, k);
const string = { type: 'string' };
const builtin = {
  type: 'object', required: ['$schema', 'name'], additionalProperties: false,
  properties: {
    $schema: { const: SCHEMA },
    name: { type: 'string', minLength: 1, maxLength: 64,
      pattern: '^(?!.*(?:--|\\.\\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$' },
    version: string, description: string, homepage: string, repository: string, license: string,
    // Aligned with official AP 1.0.0 plugin.schema.json (object only).
    author: { type: 'object', additionalProperties: false,
      properties: { name: string, email: string, url: string } },
    keywords: { type: 'array', items: string },
    extensions: { type: 'object', additionalProperties: { type: 'object' } },
  },
};
const readText = file => new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(file));
const readJson = file => JSON.parse(readText(file));
function inside(root, target) {
  const relative = path.relative(root, target);
  return relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
}
function confined(root, file) {
  const real = fs.realpathSync(file);
  if (!inside(root, real)) throw new Error('解析后位于允许目录以外');
  return real;
}
function exactChild(dir, name) {
  if (!fs.readdirSync(dir).includes(name)) throw new Error('找不到大小写完全一致的 ' + name);
  return path.join(dir, name);
}
const toPosix = p => p.split(path.sep).join('/');

// All assertion keywords in the official AP 1.0.0 schema are supported.
// Reject unknown keywords rather than silently skipping supplied constraints.
const schemaKeys = new Set(['$id', '$schema', 'title', 'description', 'type', 'required',
  'properties', 'additionalProperties', 'const', 'minLength', 'maxLength', 'pattern', 'items', 'anyOf']);
function checkSchema(rule) {
  if (!object(rule)) throw new Error('Schema 规则须为 object');
  for (const key of Object.keys(rule)) {
    if (!schemaKeys.has(key)) throw new Error('不支持的 Schema 约束: ' + key);
  }
  if (own(rule, 'type') && !['string', 'object', 'array'].includes(rule.type)) {
    throw new Error('不支持的 Schema 类型: ' + rule.type);
  }
  if (own(rule, 'properties')) {
    if (!object(rule.properties)) throw new Error('Schema properties 须为 object');
    Object.values(rule.properties).forEach(checkSchema);
  }
  if (own(rule, 'required') && (!Array.isArray(rule.required) ||
      !rule.required.every(k => typeof k === 'string'))) throw new Error('Schema required 须为 string[]');
  if (own(rule, 'additionalProperties') && typeof rule.additionalProperties !== 'boolean') {
    checkSchema(rule.additionalProperties);
  }
  if (own(rule, 'items')) checkSchema(rule.items);
  if (own(rule, 'pattern')) {
    if (typeof rule.pattern !== 'string') throw new Error('Schema pattern 须为字符串');
    new RegExp(rule.pattern, 'u');
  }
  for (const key of ['minLength', 'maxLength']) {
    if (own(rule, key) && (!Number.isInteger(rule[key]) || rule[key] < 0)) {
      throw new Error('Schema ' + key + ' 须为非负整数');
    }
  }
  if (own(rule, 'anyOf')) {
    if (!Array.isArray(rule.anyOf) || !rule.anyOf.length) throw new Error('Schema anyOf 须为非空数组');
    rule.anyOf.forEach(checkSchema);
  }
}
function validate(value, rule, where, errors) {
  const types = { object, array: Array.isArray, string: v => typeof v === 'string' };
  const fail = detail => errors.push(where + ': ' + detail);
  if (rule.type && !types[rule.type](value)) {
    fail('须为 ' + rule.type);
    return;
  }
  if (own(rule, 'const') && value !== rule.const) fail('须严格等于 ' + rule.const);
  if (rule.anyOf && !rule.anyOf.some(candidate => {
    const failures = [];
    validate(value, candidate, where, failures);
    return !failures.length;
  })) fail('不符合 anyOf 类型或字段约束');
  if (typeof value === 'string') {
    const length = [...value].length;
    if (length < rule.minLength || length > rule.maxLength) fail('不符合 minLength/maxLength 长度约束');
    if (rule.pattern && !new RegExp(rule.pattern, 'u').test(value)) fail('不符合 pattern 命名约束');
  }
  if (Array.isArray(value) && rule.items) {
    value.forEach((item, i) => validate(item, rule.items, where + '[' + i + ']', errors));
  }
  if (object(value)) {
    for (const key of rule.required ?? []) {
      if (!own(value, key)) fail('缺少必填字段 ' + key);
    }
    for (const [key, item] of Object.entries(value)) {
      if (own(rule.properties ?? {}, key)) {
        validate(item, rule.properties[key], where + '.' + key, errors);
      } else if (rule.additionalProperties === false) {
        fail('未定义字段 ' + key + ' (additionalProperties)');
      } else if (object(rule.additionalProperties)) {
        validate(item, rule.additionalProperties, where + '.' + key, errors);
      }
    }
  }
}

// Walk every logical path, including in-root aliases; detect directory cycles.
function walk(dir, root, report, visit, ancestors = new Set()) {
  try {
    const real = confined(root, dir);
    if (ancestors.has(real)) throw new Error('目录软链形成循环');
    const next = new Set(ancestors).add(real);
    for (const name of fs.readdirSync(dir)) {
      const file = path.join(dir, name);
      try {
        confined(root, file);
        const stat = fs.statSync(file);
        if (stat.isDirectory()) walk(file, root, report, visit, next);
        else if (stat.isFile()) visit(file);
        else report(file, '须为普通文件或目录');
      } catch (error) { report(file, error.message); }
    }
  } catch (error) { report(dir, error.message); }
}

const fields = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools']);
const indent = line => /^ */.exec(line)[0].length;
const blank = line => /^\s*(?:#.*)?$/.test(line);
function yamlError(line, message) {
  throw new Error('YAML frontmatter 第 ' + line + ' 行: ' + message);
}
function scalar(raw, line) {
  raw = raw.trim();
  if (!raw || raw.startsWith('#')) return null;
  if (raw.startsWith("'")) {
    const match = /^'((?:[^']|'')*)'\s*(?:#.*)?$/.exec(raw);
    if (!match) yamlError(line, '单引号字符串不完整');
    return match[1].replace(/''/g, "'");
  }
  if (raw.startsWith('"')) {
    const match = /^"((?:[^"\\]|\\.)*)"\s*(?:#.*)?$/.exec(raw);
    if (!match) yamlError(line, '双引号字符串不完整');
    const escapes = { 0: '\0', a: '\x07', b: '\b', t: '\t', n: '\n', v: '\v',
      f: '\f', r: '\r', e: '\x1b', ' ': ' ', '"': '"', '/': '/', '\\': '\\',
      N: '\u0085', _: '\u00a0', L: '\u2028', P: '\u2029' };
    return match[1].replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|.)/g, (_, code) => {
      if (own(escapes, code)) return escapes[code];
      if (/^(?:x[\da-f]{2}|u[\da-f]{4}|U[\da-f]{8})$/i.test(code)) {
        return String.fromCodePoint(Number.parseInt(code.slice(1), 16));
      }
      yamlError(line, '未知转义');
    });
  }
  const value = raw.replace(/\s+#.*$/, '').trimEnd();
  if (/^(?:null|~)$/i.test(value)) return null;
  if (/^(?:true|false)$/i.test(value)) return value.toLowerCase() === 'true';
  if (/^[+-]?(?:(?:\d[\d_]*)(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value) ||
      /^[+-]?(?:0[xob][\da-f_]+|\.(?:inf|nan))$/i.test(value)) return Number(value);
  if (value === '{}') return Object.create(null);
  if (/^[\[\]{},&*!>|%@\x60]/.test(value) || /:\s|:$/.test(value)) {
    yamlError(line, '复杂标量须使用引号或块标量');
  }
  return value;
}

// Explicit YAML subset: top-level keys, scalar strings and one metadata mapping.
function parseFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== '---') throw new Error('缺少 YAML frontmatter 起始 ---');
  const end = lines.findIndex((line, i) => i > 0 && /^---\s*$/.test(line));
  if (end < 0) throw new Error('缺少 YAML frontmatter 结束 ---');
  const data = Object.create(null);
  let i = 1;
  function valueAt(raw, parentIndent, line) {
    const block = /^([|>])([+-]?)([1-9]?)([+-]?)\s*(?:#.*)?$/.exec(raw.trim());
    if (!block) return scalar(raw, line);
    if (block[2] && block[4]) yamlError(line, '重复块标量 chomp 标记');
    let level = block[3] ? parentIndent + Number(block[3]) : undefined;
    const body = [];
    while (i < end) {
      const current = lines[i];
      if (current.trim()) {
        if (indent(current) <= parentIndent) break;
        level ??= indent(current);
        if (indent(current) < level) yamlError(i + 1, '块标量缩进不一致');
      }
      body.push(current);
      i++;
    }
    const content = body.map(row => row.trim() ? row.slice(level ?? parentIndent + 1) : '');
    let result = '';
    for (let j = 0; j < content.length; j++) {
      const row = content[j], next = content[j + 1];
      result += row;
      if (block[1] === '>' && row && next && !/^\s/.test(row) && !/^\s/.test(next)) result += ' ';
      else if (!(block[1] === '>' && !row && next && j > 0 && content[j - 1] &&
          !/^\s/.test(content[j - 1]) && !/^\s/.test(next))) result += '\n';
    }
    const chomp = block[2] || block[4];
    if (chomp === '-') return result.replace(/\n+$/, '');
    if (chomp === '+') return result;
    return result.replace(/\n+$/, result.trim() ? '\n' : '');
  }
  while (i < end) {
    if (blank(lines[i])) { i++; continue; }
    const line = i + 1;
    const property = /^([a-z][a-z-]*):(?:[ \t]+(.*)|\s*)$/.exec(lines[i++]);
    if (!property) yamlError(line, '须为顶层 key: value');
    const [, key, raw = ''] = property;
    if (!fields.has(key)) yamlError(line, '未定义字段 ' + key);
    if (own(data, key)) yamlError(line, '重复字段 ' + key);
    if (key === 'metadata' && (!raw.trim() || raw.trim().startsWith('#'))) {
      const metadata = Object.create(null);
      let level;
      while (i < end) {
        if (blank(lines[i])) { i++; continue; }
        const spaces = indent(lines[i]);
        if (!spaces) break;
        level ??= spaces;
        if (spaces !== level) yamlError(i + 1, 'metadata 仅允许一层键值映射');
        const memberLine = i + 1;
        const member = /^([^:]+):(?:[ \t]+(.*)|\s*)$/.exec(lines[i++].slice(level));
        if (!member) yamlError(memberLine, 'metadata 须为 key: value');
        const memberKey = scalar(member[1], memberLine);
        if (typeof memberKey !== 'string' || !memberKey) yamlError(memberLine, 'metadata 键须为字符串');
        if (own(metadata, memberKey)) yamlError(memberLine, '重复 metadata 键 ' + memberKey);
        metadata[memberKey] = valueAt(member[2] ?? '', level, memberLine);
      }
      if (!Object.keys(metadata).length) yamlError(line, 'metadata 须为映射；空映射使用 {}');
      data.metadata = metadata;
    } else data[key] = valueAt(raw, 0, line);
  }
  return { data, body: lines.slice(end + 1).join('\n'), bodyStart: end + 2 };
}

// Retain line breaks when removing fenced code and inline code.
function withoutFences(text) {
  let fence;
  return text.split(/\r?\n/).map(line => {
    const content = line.replace(/^\s*(?:>\s*)*/, '');
    if (fence) {
      if (new RegExp('^' + fence[0] + '{' + fence.length + ',}\\s*$').test(content)) fence = undefined;
      return '';
    }
    const start = /^(\x60{3,}|~{3,})(.*)$/.exec(content);
    if (start && !(start[1][0] === '\x60' && start[2].includes('\x60'))) {
      fence = start[1];
      return '';
    }
    return line;
  }).join('\n');
}
function fencedLines(text) {
  let fence;
  const result = [];
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    const content = line.replace(/^\s*(?:>\s*)*/, '');
    if (fence) {
      if (new RegExp('^' + fence[0] + '{' + fence.length + ',}\\s*$').test(content)) fence = undefined;
      else result.push({ line: index + 1, text: line });
      continue;
    }
    const start = /^(\x60{3,}|~{3,})(.*)$/.exec(content);
    if (start && !(start[1][0] === '\x60' && start[2].includes('\x60'))) fence = start[1];
  }
  return result;
}
function escapedAt(text, i) {
  let count = 0;
  while (i > 0 && text[--i] === '\\') count++;
  return count % 2 !== 0;
}
function codeSpans(text, keepText = false) {
  const runs = [...text.matchAll(/\x60+/g)];
  let cursor = 0, result = '';
  for (let i = 0; i < runs.length; i++) {
    const start = runs[i];
    if (escapedAt(text, start.index)) continue;
    const j = runs.findIndex((run, index) => index > i && run[0].length === start[0].length);
    if (j < 0) continue;
    const end = runs[j], spanEnd = end.index + end[0].length;
    // Unmatched backticks in separate paragraphs are not a code span.
    if (/\n[ \t]*\n/.test(text.slice(start.index, end.index))) continue;
    result += text.slice(cursor, start.index) + (keepText
      ? text.slice(start.index + start[0].length, end.index)
      : text.slice(start.index, spanEnd).replace(/[^\n]/g, ' '));
    cursor = spanEnd;
    i = j;
  }
  return result + text.slice(cursor);
}
function bracketEnd(text, start) {
  let depth = 1;
  for (let i = start + 1; i < text.length; i++) {
    if (escapedAt(text, i)) continue;
    if (text[i] === '[') depth++;
    if (text[i] === ']' && --depth === 0) return i;
  }
  return -1;
}
// Destinations may contain balanced parentheses, angle paths and quoted titles.
function destination(text, start, inline) {
  let i = start, href;
  while (/\s/.test(text[i] ?? '')) i++;
  if (text[i] === '<') {
    const end = text.indexOf('>', i + 1);
    if (end < 0 || text.slice(i + 1, end).includes('\n')) return null;
    href = text.slice(i + 1, end);
    i = end + 1;
  } else {
    const begin = i;
    let depth = 0;
    for (; i < text.length; i++) {
      if (escapedAt(text, i)) continue;
      if (text[i] === '(') depth++;
      else if (text[i] === ')') {
        if (!depth) break;
        depth--;
      } else if (/\s/.test(text[i])) break;
    }
    if (depth) return null;
    href = text.slice(begin, i);
  }
  while (/\s/.test(text[i] ?? '')) i++;
  if (inline && text[i] !== ')') {
    const quote = text[i];
    if (!['"', "'", '('].includes(quote)) return null;
    const closing = quote === '(' ? ')' : quote;
    i++;
    while (i < text.length && (text[i] !== closing || escapedAt(text, i))) i++;
    if (i === text.length) return null;
    i++;
    while (/\s/.test(text[i] ?? '')) i++;
  }
  if (inline && text[i] !== ')') return null;
  return { href: href.replace(/\\([!-/:-@\[-\x60{-~])/g, '$1'), end: inline ? i + 1 : i };
}
const labelKey = label => label.trim().replace(/\s+/g, ' ').toLowerCase();
function links(text) {
  const clean = codeSpans(withoutFences(text)).replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, ' '));
  const definitions = new Map();
  const content = clean.replace(/^ {0,3}\[([^\]\n]+)\]:[ \t]*(?:\n[ \t]*)?(\S.*)$/gm, (match, label, raw) => {
    const target = destination(raw, 0, false);
    if (target && !definitions.has(labelKey(label))) definitions.set(labelKey(label), target.href);
    return match.replace(/[^\n]/g, ' ');
  });
  const result = [];
  let line = 1;
  for (let i = 0; i < content.length; i++) {
    if (content[i] === '\n') { line++; continue; }
    if (content[i] !== '[' || escapedAt(content, i)) continue;
    const end = bracketEnd(content, i);
    if (end < 0) continue;
    let target;
    const label = content.slice(i + 1, end);
    if (content[end + 1] === '(') target = destination(content, end + 2, true);
    else if (content[end + 1] === '[') {
      const labelEnd = bracketEnd(content, end + 1);
      if (labelEnd >= 0) {
        const key = labelKey(content.slice(end + 2, labelEnd) || label);
        if (definitions.has(key)) target = { href: definitions.get(key), end: labelEnd + 1 };
      }
    } else if (definitions.has(labelKey(label))) {
      target = { href: definitions.get(labelKey(label)), end: end + 1 };
    }
    if (target) {
      result.push({ href: target.href, line });
      // A label can itself contain an image link.
      if (!label.includes('[')) {
        line += (content.slice(i, target.end).match(/\n/g) ?? []).length;
        i = target.end - 1;
      }
    }
  }
  return result;
}

function slugText(heading) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return codeSpans(heading, true)
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/!?\[([^\]]*)\]\[[^\]]*\]/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (_, entity) => {
      if (!entity.startsWith('#')) return entities[entity.toLowerCase()];
      const hex = entity[1].toLowerCase() === 'x';
      const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
      return code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/(?<![\p{L}\p{N}])_+|_+(?![\p{L}\p{N}])/gu, '')
    .toLowerCase().replace(/[^\p{L}\p{N}\p{M}_\- \t]/gu, '').replace(/[ \t]/g, '-');
}
function headingSlugs(text) {
  const used = new Set();
  for (const line of withoutFences(text).split('\n')) {
    const heading = /^ {0,3}#{1,6}(?:[ \t]+(.*)|\s*)$/.exec(line);
    if (!heading) continue;
    const base = slugText((heading[1] ?? '').replace(/[ \t]+#+\s*$/, '').trim());
    let slug = base;
    for (let n = 1; used.has(slug); n++) slug = base + '-' + n;
    used.add(slug);
  }
  return used;
}

function resolveLink(root, from, href) {
  if (/^(?:https?:\/\/|mailto:)/i.test(href)) return null;
  if (/^[a-z][a-z\d+.-]*:/i.test(href) || /^[\\/]/.test(href)) {
    throw new Error('随附材料须使用技能内的相对路径');
  }
  const hash = href.indexOf('#');
  const fragment = hash < 0 ? null : decodeURIComponent(href.slice(hash + 1));
  const relative = decodeURIComponent((hash < 0 ? href : href.slice(0, hash)).split('?')[0]);
  if (/^[a-z][a-z\d+.-]*:/i.test(relative) || /^[\\/]/.test(relative) || relative.includes('\0')) {
    throw new Error('随附材料须使用技能内的相对路径');
  }
  const realRoot = fs.realpathSync(root);
  let target = relative ? path.dirname(from) : from;
  for (const part of relative ? relative.split(/[\\/]/) : []) {
    if (!part || part === '.') continue;
    if (part === '..') target = path.dirname(target);
    else {
      try { target = exactChild(target, part); }
      catch { throw new Error('随附引用 ' + href + ' 不存在或路径大小写不匹配'); }
    }
    if (!inside(root, target) || !inside(realRoot, fs.realpathSync(target))) {
      throw new Error('随附引用 ' + href + ' 逃出本技能目录');
    }
  }
  return { target, fragment, sameDocument: !relative };
}

function checkNormativeHygiene(file, body, bodyStart, report) {
  const topLines = body.split(/\r?\n/).slice(0, 15).map(l => l.trim());
  if (!topLines.includes(EN_LEGEND) && !topLines.includes(ZH_LEGEND)) {
    report(file, '缺少标准规范用语图例（Normative terms / 规范用语）');
  }
  // Scope hedge-word bans strictly to Redlines and Steps sections (fenced/inline code excluded).
  const strippedLines = codeSpans(withoutFences(body)).split('\n');
  let inNormativeSection = false;
  for (let i = 0; i < strippedLines.length; i++) {
    const line = strippedLines[i];
    const h2 = /^ {0,3}##[ \t]+(.+?)\s*$/.exec(line);
    if (h2) {
      inNormativeSection = NORMATIVE_SECTION.test(h2[1]);
      continue;
    }
    if (!inNormativeSection) continue;
    for (const pattern of BANNED_HEDGES) {
      pattern.lastIndex = 0;
      for (const match of line.matchAll(pattern)) {
        report(file + ':' + (bodyStart + i), '红线或步骤内禁止含糊软化词: ' + match[0]);
      }
    }
  }
  // Role-aware receipt guard: inside fenced receipt templates, blind observer role MUST NOT
  // share a verdict line with target outcomes or merge verdicts.
  for (const { line, text } of fencedLines(body)) {
    const enConflict = /(?:Independent Blind Observation|Ephemeral Blind Observer)/i.test(text) &&
      /\b(?:Pass|Fix Impl|READY|MERGED)\b/.test(text);
    const zhConflict = /(?:独立盲观察|一次性盲观察)/.test(text) &&
      /(?:通过|修实现|\bREADY\b|\bMERGED\b)/.test(text);
    if (enConflict || zhConflict) {
      report(file + ':' + (bodyStart + line - 1), '角色分离冲突: 盲观察回执不得与目标裁决或合入结论并列');
    }
  }
}

// A detached skill must identify itself without its manifest or host metadata.
function checkSkillIdentity(file, body, manifest, report) {
  if (!['work-like-a-magpie', 'work-like-a-magpie-zh'].includes(manifest?.name)) return;
  const { name, version } = manifest;
  // Count conflicting versions even when a second line uses Markdown emphasis or different separators.
  const marks = body.split('\n').filter(line =>
    /^[\s*_`~]*work-like-a-magpie(?:-zh)?\b(?:\s*·|\W+v?\d+\.)/.test(line));
  // Published 0.1–0.9 bundles predate the declaration. Still check one if present.
  if (!marks.length && /^0\.[1-9]\.\d+$/.test(version)) return;
  if (typeof version !== 'string' || !version.trim()) return report('plugin.json', 'WLAM 缺少声明版本');
  const expected = name + ' · ' + version;
  const identity = /^# [^\n]+\n\n([^\n]+)/.exec(body.trimStart())?.[1];
  if (identity !== expected || marks.length !== 1) {
    report(file, '标题下须有唯一的插件与版本声明：' + expected);
  }
}

function checkSkill(dir, report, manifest) {
  let entry;
  const real = fs.realpathSync(dir);
  try {
    entry = exactChild(dir, 'SKILL.md');
    confined(real, entry);
    if (!fs.statSync(entry).isFile()) throw new Error('入口必须是普通文件');
  } catch (error) { report(path.join(dir, 'SKILL.md'), error.message); return { slug: path.basename(dir), refRelPaths: [] }; }
  const references = [], referenced = new Set(), docs = new Map(), slugs = new Map();
  try {
    if (fs.readdirSync(dir).includes('references')) {
      const refDir = path.join(dir, 'references');
      confined(real, refDir);
      if (!fs.statSync(refDir).isDirectory()) throw new Error('references 须为目录');
      walk(refDir, real, report, file => references.push(file));
    }
  } catch (error) { report(dir, error.message); }
  for (const file of [entry, ...references.filter(file => /\.md$/i.test(file))]) {
    try {
      const text = readText(file);
      for (const [index, line] of text.split(/\r?\n/).entries()) {
        const noUrls = line.replace(/(?:https?:\/\/|mailto:)[^\s<>()\]"'\x60]+/gi, '');
        for (const match of noUrls.matchAll(/\b(?:AP|H1|C1|I17|D17|G1)\b|目录回放/g)) {
          report(file + ':' + (index + 1), '泄露内部验收代号 ' + match[0]);
        }
      }
      if (file !== entry) { docs.set(file, { body: text, bodyStart: 1 }); continue; }
      const { data, body, bodyStart } = parseFrontmatter(text);
      checkSkillIdentity(file, body, manifest, report);
      if (typeof data.name !== 'string' || data.name.length > 64 ||
          !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.name)) {
        report(file, 'name 必填，须为 1–64 字符的小写字母/数字/连字符名称');
      }
      if (data.name !== path.basename(dir)) report(file, 'name 与目录名须完全一致');
      if (typeof data.description !== 'string' || !data.description.trim() || [...data.description].length > 1024) {
        report(file, 'description 必填，须为非空字符串且长度 ≤ 1024');
      }
      if (own(data, 'compatibility') &&
          (typeof data.compatibility !== 'string' || [...data.compatibility].length > 500)) {
        report(file, 'compatibility 须为字符串且长度 ≤ 500');
      }
      for (const key of ['license', 'allowed-tools']) {
        if (own(data, key) && typeof data[key] !== 'string') report(file, key + ' 须为字符串');
      }
      if (own(data, 'metadata') && (!object(data.metadata) ||
          !Object.values(data.metadata).every(v => typeof v === 'string'))) {
        report(file, 'metadata 须为一层字符串键值映射');
      }
      if (!body.trim()) report(file, '操作正文不能为空');
      if (body.replace(/\n$/, '').split('\n').length > 500) report(file, '正文超过 500 行');
      const skillBytes = Buffer.byteLength(text, 'utf8');
      if (skillBytes > MAX_SKILL_BYTES) report(file, 'SKILL.md 超过 ' + MAX_SKILL_BYTES + ' 字节上限 (' + skillBytes + ' B)');
      checkNormativeHygiene(file, body, bodyStart, report);
      docs.set(file, { body, bodyStart });
    } catch (error) { report(file, error.message); }
  }
  for (const [file, { body, bodyStart }] of docs) {
    for (const { href, line } of links(body)) {
      const where = file + ':' + (bodyStart + line - 1);
      try {
        const link = resolveLink(dir, file, href);
        if (!link) continue;
        const { target, fragment, sameDocument } = link;
        if (file !== entry && !sameDocument && target !== file && /\.md$/i.test(target)) {
          report(where, '违反一层深度: references 不得链接其他本地 .md (' + href + ')');
        }
        if (file === entry && !sameDocument) referenced.add(target);
        if (fragment !== null && fragment !== '') {
          if (!fs.statSync(target).isFile()) throw new Error('#fragment 目标不是文件: ' + href);
          if (!slugs.has(target)) slugs.set(target, headingSlugs(docs.get(target)?.body ?? readText(target)));
          if (!slugs.get(target).has(fragment)) throw new Error('#fragment 锚点不存在: ' + href);
        }
      } catch (error) { report(where, error.message); }
    }
  }
  for (const file of references) {
    if (!referenced.has(file)) report(file, '孤儿参考文件: 未被所属 SKILL.md 直接引用');
  }
  return {
    slug: path.basename(dir),
    refRelPaths: references.map(f => toPosix(path.relative(dir, f))).sort(),
  };
}

function checkPackage(input, schema) {
  const errors = [];
  const report = (file, detail) => errors.push(input + ': ' + file + ': ' + detail);
  let root, manifest = null;
  const skillMap = new Map();
  try { root = fs.realpathSync(input); }
  catch (error) { report(input, error.message); return { input, root: null, manifest, skillMap, errors }; }
  walk(root, root, report, () => {});
  try {
    const manifestFile = confined(root, exactChild(root, 'plugin.json'));
    if (!fs.statSync(manifestFile).isFile()) throw new Error('plugin.json 须为普通文件');
    manifest = readJson(manifestFile);
    validate(manifest, builtin, input + ': plugin.json', errors);
    if (schema) validate(manifest, schema, input + ': plugin.json (外部 Schema)', errors);
  } catch (error) { report('plugin.json', error.message); }
  try {
    if (fs.readdirSync(root).some(name => name.toLowerCase() === 'mcp.json')) {
      report('mcp.json', '本包不得声明 MCP 服务');
    }
    const skills = exactChild(root, 'skills');
    confined(root, skills);
    const directories = [];
    for (const name of fs.readdirSync(skills)) {
      const dir = path.join(skills, name);
      try {
        confined(root, dir);
        if (fs.statSync(dir).isDirectory()) directories.push(dir);
      } catch (error) { report(dir, error.message); }
    }
    if (directories.length !== EXPECTED_SKILL_COUNT) {
      report('skills/', '须正好包含 ' + EXPECTED_SKILL_COUNT + ' 个技能目录，实际 ' + directories.length);
    }
    for (const dir of directories) {
      const info = checkSkill(dir, report, manifest);
      skillMap.set(info.slug, info.refRelPaths);
    }
  } catch (error) { report('skills/', error.message); }
  if (!errors.length) {
    console.log(input + ': plugin.json OK');
    console.log(input + ': ' + EXPECTED_SKILL_COUNT + ' skills OK');
  }
  return { input, root, manifest, skillMap, errors };
}

function checkRepoParity(repoRoot, enResult, zhResult) {
  const errors = [];
  const fail = detail => errors.push(repoRoot + ': repo-parity: ' + detail);
  const realRepo = fs.realpathSync(repoRoot);
  if (enResult.root && !inside(realRepo, enResult.root)) fail('EN 插件包目录解析后逃出仓库根');
  if (zhResult.root && !inside(realRepo, zhResult.root)) fail('ZH 插件包目录解析后逃出仓库根');
  if (enResult.manifest && enResult.manifest.name !== 'work-like-a-magpie') {
    fail('EN 包 manifest.name 须为 work-like-a-magpie，实际: ' + enResult.manifest.name);
  }
  if (zhResult.manifest && zhResult.manifest.name !== 'work-like-a-magpie-zh') {
    fail('ZH 包 manifest.name 须为 work-like-a-magpie-zh，实际: ' + zhResult.manifest.name);
  }
  for (const [label, res] of [['EN', enResult], ['ZH', zhResult]]) {
    const actual = [...res.skillMap.keys()].sort();
    if (JSON.stringify(actual) !== JSON.stringify(CANONICAL_SKILLS)) {
      fail(label + ' 包技能目录集合须为标准六项 (' + CANONICAL_SKILLS.join(', ') + ')，实际: ' + actual.join(', '));
    }
  }
  if (enResult.manifest && zhResult.manifest) {
    if (!enResult.manifest.version || enResult.manifest.version !== zhResult.manifest.version) {
      fail('EN/ZH plugin.json version 不一致: ' + enResult.manifest.version + ' vs ' + zhResult.manifest.version);
    }
  }
  for (const slug of CANONICAL_SKILLS) {
    const enRefs = enResult.skillMap.get(slug);
    const zhRefs = zhResult.skillMap.get(slug);
    if (enRefs && zhRefs && JSON.stringify(enRefs) !== JSON.stringify(zhRefs)) {
      fail('技能 ' + slug + ' EN/ZH 参考路径不对称: [' + enRefs.join(', ') + '] vs [' + zhRefs.join(', ') + ']');
    }
  }
  const marketFile = path.join(repoRoot, '.agents', 'plugins', 'marketplace.json');
  try {
    const market = readJson(marketFile);
    if (!object(market) || !Array.isArray(market.plugins)) {
      fail('marketplace.json 须包含 plugins 数组');
    } else {
      const expected = [
        { name: 'work-like-a-magpie', root: enResult.root },
        { name: 'work-like-a-magpie-zh', root: zhResult.root },
      ];
      if (market.plugins.length !== expected.length) {
        fail('marketplace.json plugins 条目数须为 ' + expected.length + '，实际 ' + market.plugins.length);
      }
      for (const item of expected) {
        const entry = market.plugins.find(p => p?.name === item.name);
        if (!entry) {
          fail('marketplace.json 缺少插件条目: ' + item.name);
          continue;
        }
        if (entry.source?.source !== 'local' || typeof entry.source?.path !== 'string') {
          fail('marketplace.json 条目 ' + item.name + ' 须声明 local source.path');
          continue;
        }
        const resolved = fs.realpathSync(path.resolve(repoRoot, entry.source.path));
        if (item.root && resolved !== item.root) {
          fail('marketplace.json 条目 ' + item.name + ' 路径指向 ' + entry.source.path + '，与实际包目录不一致');
        }
      }
    }
  } catch (error) {
    fail('marketplace.json 校验失败: ' + error.message);
  }
  if (!errors.length && !enResult.errors.length && !zhResult.errors.length) {
    console.log(repoRoot + ': dual-package parity & marketplace OK');
  }
  return errors;
}

try {
  const { values } = parseArgs({ options: {
    package: { type: 'string', multiple: true },
    schema: { type: 'string' },
    repo: { type: 'string' },
  } });
  if (values.package && values.repo !== undefined) {
    throw new Error('--repo 与 --package 不得同时使用');
  }
  let schema;
  if (values.schema !== undefined) {
    schema = readJson(values.schema);
    if (schema?.$id !== SCHEMA) throw new Error('请提供 Agent Plugins 1.0.0 官方 plugin.schema.json ($id)');
    checkSchema(schema);
  }
  if (values.package) {
    const errors = values.package.flatMap(input => checkPackage(input, schema).errors);
    if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  } else {
    const repoRoot = values.repo ? path.resolve(values.repo) : repository;
    const realRepo = fs.realpathSync(repoRoot);
    const enDir = path.join(repoRoot, 'plugins', 'work-like-a-magpie');
    const zhDir = path.join(repoRoot, 'plugins', 'work-like-a-magpie-zh');
    const missing = [enDir, zhDir].filter(dir => !fs.existsSync(dir));
    if (missing.length) {
      throw new Error('默认双包模式缺少必需插件包: ' + missing.join(', '));
    }
    confined(realRepo, enDir);
    confined(realRepo, zhDir);
    const enResult = checkPackage(enDir, schema);
    const zhResult = checkPackage(zhDir, schema);
    const parityErrors = checkRepoParity(repoRoot, enResult, zhResult);
    const errors = [...enResult.errors, ...zhResult.errors, ...parityErrors];
    if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
