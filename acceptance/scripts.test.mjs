// Offline black-box acceptance tests. Each case runs the public CLI in a new
// process against disposable inputs, never against mutable delivery packages.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { inflateRawSync, crc32 } from 'node:zlib';

const acceptance = path.dirname(fileURLToPath(import.meta.url));
const schemaId = 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json';
const names = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta'];
const canonicalSkills = [
  'build-regression-gate',
  'curate-project-memory',
  'gate-spec-merge',
  'scope-change',
  'trace-subsystem',
  'verify-change',
];
const enLegend = 'Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.';
const zhLegend = '规范用语：必须／不得＝硬要求；宜／不宜＝无正当理由须遵守的推荐；可＝仅表许可；步骤内祈使句＝进入该分支后即须执行的动作。';
const members = ['README.md', 'stale-en.json', 'candidate.patch', 'receipt.md', 'LICENSE-upstream.txt'];
const backtick = String.fromCharCode(96);
const write = (file, data) => fs.writeFileSync(file, data);
const read = file => fs.readFileSync(file, 'utf8');
const json = (file, data) => write(file, JSON.stringify(data, null, 2));

function temp(t) {
  const parent = fs.realpathSync(os.tmpdir());
  const dir = fs.mkdtempSync(path.join(parent, 'magpie-cli-'));
  t.after(() => {
    assert.equal(path.dirname(fs.realpathSync(dir)), parent);
    assert.ok(path.basename(dir).startsWith('magpie-cli-'));
    fs.rmSync(dir, { recursive: true });
  });
  return dir;
}
function cli(script, args, input, options = {}) {
  const result = spawnSync(process.execPath, [path.join(acceptance, script), ...args], {
    input, encoding: 'utf8', timeout: 20_000, windowsHide: true, ...options,
  });
  if (result.error) throw result.error;
  assert.equal(result.signal, null);
  return result;
}
function good(result) {
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  return result.stdout;
}
function bad(result, diagnostic) {
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, diagnostic);
}

function formatFixture(t, dir = path.join(temp(t), 'plugin'), skillNames = names, lang = 'en') {
  fs.mkdirSync(dir, { recursive: true });
  const manifest = path.join(dir, 'plugin.json');
  json(manifest, {
    $schema: schemaId, name: 'sample.plugin', version: '1.0.0', description: 'Sample',
    author: { name: 'Writer', email: 'writer@example.invalid' },
    homepage: 'https://example.invalid', repository: 'https://example.invalid/repo',
    license: 'MIT', keywords: ['sample'], extensions: { 'example.client': { enabled: true } },
  });
  const skills = path.join(dir, 'skills');
  fs.mkdirSync(skills);
  const legend = lang === 'zh' ? zhLegend : enLegend;
  for (const name of skillNames) {
    const skill = path.join(skills, name);
    fs.mkdirSync(skill);
    write(path.join(skill, 'SKILL.md'), [
      '---', 'name: ' + name, 'description: Valid skill', '---', '',
      '# Heading', '', legend, '',
      lang === 'zh' ? '## 先看权限与停手红线' : '## Authority & Stop Redlines (Check First)', '',
      lang === 'zh' ? '- 必须遵守边界。' : '- You MUST respect boundaries.', '',
      lang === 'zh' ? '## 执行步骤' : '## Steps', '',
      lang === 'zh' ? '1. 执行核验。' : '1. Verify inputs.', '',
    ].join('\n'));
  }
  const first = skillNames[0];
  const entry = path.join(skills, first, 'SKILL.md');
  const refs = path.join(skills, first, 'references');
  fs.mkdirSync(refs);
  const ref = path.join(refs, 'guide.md');
  const image = path.join(refs, 'diagram (one).svg');
  write(image, '<svg xmlns="http://www.w3.org/2000/svg"/>');
  // CRLF, plain/quoted/folded/literal values, one metadata map, comments,
  // Chinese encoded anchor, repeated headings, fenced and inline examples.
  write(entry, [
    '---', '# A comment', 'name: "' + first + '" # exact name',
    'description: >-', '  A folded first line', '  and a second line.',
    "license: 'MIT'", 'compatibility: |', '  Works offline.',
    'metadata:', "  author: 'It''s a sample'", '  version: "1.0\\u0030"',
    'allowed-tools: Read Bash', '---', '',
    '# **Quick** ' + backtick + 'Start' + backtick, '', legend, '',
    '## 中文标题', '## Repeat', '## Repeat',
    '[local](#quick-start) [中文](#中文标题) [repeat](#repeat-1)',
    '[guide](references/guide.md#' + encodeURIComponent('另一个标题') + ')',
    '[English](references/guide.md#english-title)',
    '![diagram](<references/diagram (one).svg> "Diagram")',
    '[external](https://example.invalid/AP/H1) [mail](mailto:user@example.invalid)',
    backtick + '[ignored](missing.md)' + backtick,
    backtick.repeat(3) + 'md', '[ignored](missing.md)', backtick.repeat(3),
    '~~~md', '[ignored](missing.md)', '~~~', '',
    '## Authority & Stop Redlines (Check First)', '',
    '- Observer MUST NOT emit `Pass` or target verdicts.', '',
    '## Steps', '',
    '1. Verify outputs cleanly; 按项目明示优先级裁决冲突，不误报名词。', '',
  ].join('\r\n'));
  write(ref, '# 另一个标题\n## English Title\n[back](#另一个标题)\n[web](https://example.invalid/H1)\n历史案例连续数次出现，可按需使用 as needed。\n');
  return { dir, manifest, skills, entry, refs, ref };
}

function repoFixture(t) {
  const repo = temp(t);
  const enDir = path.join(repo, 'plugins', 'work-like-a-magpie');
  const zhDir = path.join(repo, 'plugins', 'work-like-a-magpie-zh');
  const en = formatFixture(t, enDir, canonicalSkills, 'en');
  const zh = formatFixture(t, zhDir, canonicalSkills, 'zh');
  changeManifest(en, m => { m.name = 'work-like-a-magpie'; m.version = '0.4.0'; });
  changeManifest(zh, m => { m.name = 'work-like-a-magpie-zh'; m.version = '0.4.0'; });
  const marketDir = path.join(repo, '.agents', 'plugins');
  fs.mkdirSync(marketDir, { recursive: true });
  const market = path.join(marketDir, 'marketplace.json');
  json(market, {
    name: 'magpie-local',
    plugins: [
      { name: 'work-like-a-magpie', source: { source: 'local', path: './plugins/work-like-a-magpie' }, policy: { installation: 'AVAILABLE' }, category: 'Productivity' },
      { name: 'work-like-a-magpie-zh', source: { source: 'local', path: './plugins/work-like-a-magpie-zh' }, policy: { installation: 'AVAILABLE' }, category: 'Productivity' },
    ],
  });
  return { repo, en, zh, market };
}

const format = (...args) => cli('check-format.mjs', args);
const check = fixture => format('--package', fixture.dir);
const changeManifest = (fixture, mutate) => {
  const manifest = JSON.parse(read(fixture.manifest));
  mutate(manifest);
  json(fixture.manifest, manifest);
};
const append = (file, line) => fs.appendFileSync(file, '\n' + line + '\n');

test('format: compliant six-skill package, including Chinese and duplicate anchors', t => {
  const fixture = formatFixture(t);
  const output = good(check(fixture));
  assert.match(output, /plugin\.json OK/);
  assert.match(output, /6 skills OK/);
});
test('format: explicit packages are all checked', t => {
  const first = formatFixture(t);
  const second = formatFixture(t);
  const output = good(format('--package', first.dir, '--package', second.dir));
  assert.equal((output.match(/6 skills OK/g) ?? []).length, 2);
  changeManifest(second, manifest => { delete manifest.name; });
  bad(format('--package', first.dir, '--package', second.dir), /缺少必填字段 name/);
});
test('format: builtin author rule aligns with official schema (no mode flip)', t => {
  const fixture = formatFixture(t);
  const schema = path.join(temp(t), 'schema.json');
  const str = { type: 'string' };
  json(schema, {
    $schema: 'https://json-schema.org/draft/2020-12/schema', $id: schemaId,
    title: 'Agent Plugins Manifest', type: 'object', required: ['$schema', 'name'],
    additionalProperties: false,
    properties: {
      $schema: { const: schemaId },
      name: { type: 'string', minLength: 1, maxLength: 64,
        pattern: '^(?!.*(?:--|\\.\\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$' },
      version: str, description: str, author: { type: 'object', additionalProperties: false,
        properties: { name: str, email: str, url: str } },
      homepage: str, repository: str, license: str, keywords: { type: 'array', items: str },
      extensions: { type: 'object', additionalProperties: { type: 'object' } },
    },
  });
  good(format('--package', fixture.dir, '--schema', schema));
  changeManifest(fixture, manifest => { manifest.author = 'Writer'; });
  bad(check(fixture), /author.*object/);
  bad(format('--package', fixture.dir, '--schema', schema), /外部 Schema.*author.*object/);
  json(schema, { $id: 'https://wrong.example/schema' });
  bad(format('--package', fixture.dir, '--schema', schema), /\$id/);
});

test('format: repo dual-package mode passes and catches missing package, slug, parity, and marketplace drift', t => {
  const rf = repoFixture(t);
  const okOut = good(format('--repo', rf.repo));
  assert.match(okOut, /dual-package parity & marketplace OK/);

  // 1. Version drift between EN and ZH
  changeManifest(rf.zh, m => { m.version = '0.3.0'; });
  bad(format('--repo', rf.repo), /version 不一致/);
  changeManifest(rf.zh, m => { m.version = '0.4.0'; });

  // 2. Asymmetric reference path
  const extraRef = path.join(rf.zh.refs, 'extra.md');
  write(extraRef, '# Extra\n');
  append(rf.zh.entry, '[extra](references/extra.md)');
  bad(format('--repo', rf.repo), /参考路径不对称/);
  fs.unlinkSync(extraRef);
  write(rf.zh.entry, read(rf.zh.entry).replace('\n[extra](references/extra.md)\n', ''));

  // 3. Marketplace path drift
  const origMarket = read(rf.market);
  json(rf.market, {
    name: 'magpie-local',
    plugins: [
      { name: 'work-like-a-magpie', source: { source: 'local', path: './plugins/work-like-a-magpie' } },
      { name: 'work-like-a-magpie-zh', source: { source: 'local', path: './plugins/work-like-a-magpie' } },
    ],
  });
  bad(format('--repo', rf.repo), /marketplace\.json.*不一致/);
  write(rf.market, origMarket);

  // 4. Non-canonical slug
  const renamed = path.join(rf.en.skills, 'custom-slug');
  fs.renameSync(path.join(rf.en.skills, 'scope-change'), renamed);
  write(path.join(renamed, 'SKILL.md'), read(path.join(renamed, 'SKILL.md')).replace('name: scope-change', 'name: custom-slug'));
  bad(format('--repo', rf.repo), /标准六项/);
  fs.renameSync(renamed, path.join(rf.en.skills, 'scope-change'));
  write(path.join(rf.en.skills, 'scope-change', 'SKILL.md'),
    read(path.join(rf.en.skills, 'scope-change', 'SKILL.md')).replace('name: custom-slug', 'name: scope-change'));

  // 5. Mixing --repo and --package MUST fail cleanly rather than silently ignoring --repo
  bad(format('--repo', rf.repo, '--package', rf.en.dir), /--repo 与 --package 不得同时使用/);

  // 6. Missing ZH package MUST NOT degrade to single-package green
  fs.rmSync(rf.zh.dir, { recursive: true });
  bad(format('--repo', rf.repo), /默认双包模式缺少必需插件包/);
});

const formatFailures = [
  ['missing name', f => changeManifest(f, m => { delete m.name; }), /缺少必填字段 name/],
  ['unknown manifest field', f => changeManifest(f, m => { m.unexpected = true; }), /未定义字段 unexpected/],
  ['bad schema identifier', f => changeManifest(f, m => { m.$schema = 'wrong'; }), /\$schema.*须严格等于/],
  ['invalid plugin name', f => changeManifest(f, m => { m.name = 'bad--name'; }), /plugin\.json\.name.*pattern/],
  ['bad standard field type', f => changeManifest(f, m => { m.keywords = ['ok', 5]; }), /keywords\[1\].*string/],
  ['bad extension value', f => changeManifest(f, m => { m.extensions = { bad: 'value' }; }), /extensions\.bad.*object/],
  ['mcp.json', f => write(path.join(f.dir, 'mcp.json'), '{}'), /mcp\.json.*MCP/],
  ['wrong skill count', f => fs.mkdirSync(path.join(f.skills, 'eta')), /正好包含 6 个技能目录/],
  ['wrong entry case', f => fs.renameSync(f.entry, path.join(path.dirname(f.entry), 'skill.md')), /大小写完全一致的 SKILL\.md/],
  ['wrong plugin manifest case', f => fs.renameSync(f.manifest, path.join(f.dir, 'Plugin.json')), /大小写完全一致的 plugin\.json/],
  ['missing description', f => write(f.entry, '---\nname: alpha\n---\n# Instructions\n' + enLegend + '\n'), /description 必填/],
  ['mismatched skill name', f => write(f.entry, read(f.entry).replace('name: "alpha"', 'name: wrong')), /name 与目录名须完全一致/],
  ['description is not a string', f => write(f.entry, '---\nname: alpha\ndescription: true\n---\n# Instructions\n' + enLegend + '\n'), /description 必填/],
  ['description over length', f => write(f.entry, '---\nname: alpha\ndescription: ' + 'a'.repeat(1025) + '\n---\n' + enLegend + '\n'), /description.*1024/],
  ['unknown frontmatter field', f => write(f.entry, read(f.entry).replace('name: "alpha"', 'unexpected: value\r\nname: "alpha"')), /未定义字段 unexpected/],
  ['non-string compatibility', f => write(f.entry, '---\nname: alpha\ndescription: ok\ncompatibility: 45\n---\n' + enLegend + '\n'), /compatibility.*字符串/],
  ['nested metadata', f => write(f.entry, '---\nname: alpha\ndescription: ok\nmetadata:\n  key:\n    nested: value\n---\n' + enLegend + '\n'), /metadata.*一层/],
  ['empty body', f => write(f.entry, '---\nname: alpha\ndescription: ok\n---\n'), /正文不能为空/],
  ['body over 500 lines', f => append(f.entry, 'Instructions.\n'.repeat(501)), /正文超过 500 行/],
  ['broken path', f => append(f.entry, '[bad](references/missing.md)'), /missing\.md.*不存在/],
  ['wrong link case', f => append(f.entry, '[bad](references/Guide.md)'), /Guide\.md.*大小写不匹配/],
  ['broken local fragment', f => append(f.entry, '[bad](#absent)'), /#fragment 锚点不存在: #absent/],
  ['broken Chinese fragment', f => append(f.entry, '[bad](references/guide.md#不存在)'), /#fragment 锚点不存在: references\/guide\.md#不存在/],
  ['broken fragment in reference', f => append(f.ref, '[bad](#missing)'), /guide\.md:\d+: #fragment 锚点不存在/],
  ['broken image path', f => append(f.entry, '![bad](missing.svg)'), /missing\.svg.*不存在/],
  ['reference-style broken link', f => append(f.entry, '[bad][target]\n[target]: missing.md'), /missing\.md.*不存在/],
  ['wrong disclosure depth', f => {
    write(path.join(f.refs, 'second.md'), '# Second\n');
    append(f.entry, '[second](references/second.md)');
    append(f.ref, '[second](second.md)');
  }, /违反一层深度/],
  ['orphan reference', f => write(path.join(f.refs, 'orphan.txt'), 'Unused.'), /orphan\.txt: 孤儿参考文件/],
  ['cross-skill link', f => append(f.entry, '[other](../beta/SKILL.md)'), /逃出本技能目录/],
  ['escaped percent-encoded link', f => append(f.entry, '[bad](%2e%2e/beta/SKILL.md)'), /逃出本技能目录/],
  ['absolute Windows path', f => append(f.entry, '[bad](C:/outside.md)'), /技能内的相对路径/],
  ['file URL', f => append(f.entry, '[bad](file:///outside.md)'), /技能内的相对路径/],
  ['AP leak', f => append(f.entry, 'AP result.'), /SKILL\.md:\d+: 泄露内部验收代号 AP/],
  ['H1 leak', f => append(f.ref, 'H1 result.'), /guide\.md:\d+: 泄露内部验收代号 H1/],
  ['C1 leak', f => append(f.ref, 'C1 result.'), /guide\.md:\d+: 泄露内部验收代号 C1/],
  ['I17 leak', f => append(f.ref, 'I17 result.'), /guide\.md:\d+: 泄露内部验收代号 I17/],
  ['D17 leak', f => append(f.ref, 'D17 result.'), /guide\.md:\d+: 泄露内部验收代号 D17/],
  ['G1 leak', f => append(f.ref, 'G1 result.'), /guide\.md:\d+: 泄露内部验收代号 G1/],
  ['Chinese jargon leak', f => append(f.ref, '目录回放'), /guide\.md:\d+: 泄露内部验收代号 目录回放/],
  ['missing normative legend', f => write(f.entry, read(f.entry).replace(enLegend, 'No legend here.')), /缺少标准规范用语图例/],
  ['ZH banned hedge 可记入 in Steps', f => append(f.entry, '2. 事故可记入经验库。'), /禁止含糊软化词: 可记入/],
  ['ZH banned hedge 按需阅读 in Steps', f => append(f.entry, '2. 按需阅读 [guide](references/guide.md)。'), /禁止含糊软化词: 按需阅读/],
  ['ZH banned hedge 尽量 in Steps', f => append(f.entry, '2. 尽量保持一致。'), /禁止含糊软化词: 尽量/],
  ['ZH banned hedge 优先 in Steps', f => append(f.entry, '2. 优先运行本地测试。'), /禁止含糊软化词: 优先/],
  ['EN banned hedge as needed in Steps', f => append(f.entry, '2. Edit files as needed.'), /禁止含糊软化词: as needed/],
  ['EN banned hedge try to in Steps', f => append(f.entry, '2. Try to run tests.'), /禁止含糊软化词: Try to/],
  ['EN blind observer + Pass receipt conflict', f => append(f.entry, '```text\nVerdict | <Single-Session Review / Independent Blind Observation> | <Pass / Fix Impl>\n```'), /角色分离冲突/],
  ['ZH blind observer + 通过 receipt conflict', f => append(f.entry, '```text\n结论｜<单会话复核 / 独立盲观察>｜<通过 / 修实现>\n```'), /角色分离冲突/],
];
for (const [name, mutate, diagnostic] of formatFailures) {
  test('format rejects ' + name, t => {
    const fixture = formatFixture(t);
    mutate(fixture);
    bad(check(fixture), diagnostic);
  });
}
test('format rejects a directory link outside the package', t => {
  const fixture = formatFixture(t);
  const outside = temp(t);
  write(path.join(outside, 'outside.md'), '# Outside');
  fs.symlinkSync(outside, path.join(fixture.dir, 'escape'), process.platform === 'win32' ? 'junction' : 'dir');
  bad(check(fixture), /escape: 解析后位于允许目录以外/);
});

function replayFixture(t) {
  const dir = temp(t), source = path.join(dir, 'source'), target = path.join(dir, 'result.zip');
  fs.mkdirSync(source);
  for (const name of members) fs.copyFileSync(path.join(acceptance, 'history', 'H1', name), path.join(source, name));
  return { source, target };
}
const replay = fixture => cli('export-replay.mjs', [fixture.source, fixture.target]);

// Independent consumer: read the directory at EOCD, then inflate its local
// entries; verify sizes, UTF-8 flags, CRC via Node's implementation and bytes.
function unzip(buffer) {
  const end = buffer.length - 22;
  assert.equal(buffer.readUInt32LE(end), 0x06054b50);
  assert.equal(buffer.readUInt16LE(end + 20), 0);
  const count = buffer.readUInt16LE(end + 10);
  assert.equal(buffer.readUInt16LE(end + 8), count);
  const directory = buffer.readUInt32LE(end + 16);
  assert.equal(directory + buffer.readUInt32LE(end + 12), end);
  let cursor = directory;
  const result = new Map();
  for (let i = 0; i < count; i++) {
    assert.equal(buffer.readUInt32LE(cursor), 0x02014b50);
    assert.equal(buffer.readUInt16LE(cursor + 8), 0x0800);
    assert.equal(buffer.readUInt16LE(cursor + 10), 8);
    const crc = buffer.readUInt32LE(cursor + 16);
    const compressed = buffer.readUInt32LE(cursor + 20), size = buffer.readUInt32LE(cursor + 24);
    const nameLength = buffer.readUInt16LE(cursor + 28);
    const extra = buffer.readUInt16LE(cursor + 30), comment = buffer.readUInt16LE(cursor + 32);
    const local = buffer.readUInt32LE(cursor + 42);
    const name = buffer.toString('utf8', cursor + 46, cursor + 46 + nameLength);
    assert.ok(!result.has(name));
    assert.equal(buffer.readUInt32LE(local), 0x04034b50);
    assert.equal(buffer.readUInt16LE(local + 6), 0x0800);
    assert.equal(buffer.readUInt16LE(local + 8), 8);
    assert.equal(buffer.readUInt32LE(local + 14), crc);
    assert.equal(buffer.readUInt32LE(local + 18), compressed);
    assert.equal(buffer.readUInt32LE(local + 22), size);
    const localNameLength = buffer.readUInt16LE(local + 26);
    assert.equal(buffer.toString('utf8', local + 30, local + 30 + localNameLength), name);
    const body = local + 30 + localNameLength + buffer.readUInt16LE(local + 28);
    assert.ok(body + compressed <= directory);
    const data = inflateRawSync(buffer.subarray(body, body + compressed));
    assert.equal(data.length, size);
    assert.equal(crc32(data), crc);
    result.set(name, data);
    cursor += 46 + nameLength + extra + comment;
  }
  assert.equal(cursor, end);
  return result;
}
test('replay: real history H1 round-trips byte for byte', t => {
  const fixture = replayFixture(t);
  good(replay(fixture));
  const actual = unzip(fs.readFileSync(fixture.target));
  assert.deepEqual([...actual.keys()], members);
  for (const name of members) assert.deepEqual(actual.get(name), fs.readFileSync(path.join(fixture.source, name)));
});
for (const token of ['AP_DEMO_KEY_synthetic-123456789', 'Authorization: Bearer fake-synthetic-value']) {
  test('replay rejects ' + token.split(' ')[0].replace(/AP_DEMO_KEY_.*/, 'demo key') + ' and recovers on same fixture after replacing canary', t => {
    const fixture = replayFixture(t);
    const receiptPath = path.join(fixture.source, 'receipt.md');
    write(receiptPath, 'Safe line\n' + token + '\n');
    // Bad case: outermost exit non-zero, no ZIP produced, secret not echoed.
    const result = replay(fixture);
    bad(result, /receipt\.md:2: 请用合成值替换凭据/);
    assert.equal(fs.existsSync(fixture.target), false);
    const secret = token.includes('Bearer ') ? token.split('Bearer ')[1] : token;
    assert.ok(!(result.stderr + result.stdout).includes(secret));
    // Bypass control: raw unguarded read of the same bad fixture still contains the secret.
    assert.ok(read(receiptPath).includes(secret));
    // Recovery on the exact same failed fixture: replace canary and rerun exact export entry.
    write(receiptPath, 'Safe line\n<REDACTED_SYNTHETIC_PLACEHOLDER>\n');
    good(replay(fixture));
    const actual = unzip(fs.readFileSync(fixture.target));
    assert.equal(actual.get('receipt.md').toString('utf8'), 'Safe line\n<REDACTED_SYNTHETIC_PLACEHOLDER>\n');
  });
}
test('replay refuses to overwrite existing ZIP', t => {
  const fixture = replayFixture(t);
  const original = Buffer.from('existing file');
  write(fixture.target, original);
  bad(replay(fixture), /目标附件已存在/);
  assert.deepEqual(fs.readFileSync(fixture.target), original);
});
test('replay rejects missing member without creating ZIP', t => {
  const fixture = replayFixture(t);
  fs.unlinkSync(path.join(fixture.source, 'candidate.patch'));
  bad(replay(fixture), /candidate\.patch: 缺少本地普通文件/);
  assert.equal(fs.existsSync(fixture.target), false);
});
test('replay rejects invalid UTF-8 without creating ZIP', t => {
  const fixture = replayFixture(t);
  write(path.join(fixture.source, 'README.md'), Buffer.from([0xff, 0xfe]));
  bad(replay(fixture), /README\.md:.*UTF-8/);
  assert.equal(fs.existsSync(fixture.target), false);
});

function codexFixture(t, { stallAfterInit = false } = {}) {
  const cwd = temp(t), root = path.join(cwd, 'installed skills'), mock = path.join(cwd, 'mock.mjs');
  const skills = [
    { name: 'scope-change', enabled: true, pluginId: 'work-like-a-magpie@magpie-local',
      path: path.join(cwd, 'english', 'scope-change', 'SKILL.md') },
    { name: 'scope-change', enabled: true, pluginId: 'work-like-a-magpie-zh@magpie-local',
      path: path.join(cwd, 'chinese', 'scope-change', 'SKILL.md') },
    { name: 'trace-subsystem', enabled: true, pluginId: 'other@local',
      path: path.join(root, 'trace-subsystem', 'SKILL.md') },
    { name: 'disabled', enabled: false, pluginId: 'other@local',
      path: path.join(root, 'disabled', 'SKILL.md') },
  ];
  for (const { path: file } of skills) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    write(file, '# Mock\n');
  }
  const errors = [
    'work-like-a-magpie: en warning',
    'work-like-a-magpie-zh: zh warning',
    'other@local: other warning',
    { path: path.join(root, 'trace-subsystem', 'SKILL.md'), message: 'extra-root warning' },
    'unrelated: warning',
  ];
  write(mock, [
    "import assert from 'node:assert/strict';",
    "import { createInterface } from 'node:readline';",
    "assert.deepEqual(process.argv.slice(2), ['--no-daemon', 'app-server', '--stdio']);",
    'const cwd = ' + JSON.stringify(cwd) + ';',
    'const root = ' + JSON.stringify(root) + ';',
    'const skills = ' + JSON.stringify(skills) + ';',
    'const errors = ' + JSON.stringify(errors) + ';',
    'const stallAfterInit = ' + JSON.stringify(stallAfterInit) + ';',
    'const send = v => console.log(JSON.stringify(v));',
    'let state = 0;',
    'for await (const line of createInterface({input: process.stdin, crlfDelay: Infinity})) {',
    '  const msg = JSON.parse(line);',
    '  const reply = result => send({id: msg.id, result});',
    '  switch (msg.method) {',
    "    case 'initialize':",
    '      assert.equal(state++, 0);',
    "      assert.deepEqual(msg.params.clientInfo, {name: 'magpie_local_replay', version: '1'});",
    "      reply({userAgent: 'mock-codex'}); break;",
    "    case 'initialized': assert.equal(state++, 1); break;",
    "    case 'skills/extraRoots/set':",
    '      assert.equal(state++, 2); assert.deepEqual(msg.params.extraRoots, [root]); reply({}); break;',
    "    case 'skills/list':",
    '      if (stallAfterInit) { await new Promise(() => {}); }',
    '      assert.ok(state === 2 || state === 3); state = 4;',
    '      assert.deepEqual(msg.params, {cwds: [cwd], forceReload: true});',
    '      reply({data:[{skills, errors}]}); break;',
    "    case 'thread/start':",
    '      assert.equal(state++, 4);',
    "      assert.equal(msg.params.cwd, cwd); assert.equal(msg.params.sandbox, 'read-only');",
    "      assert.equal(msg.params.approvalPolicy, 'never'); assert.equal(msg.params.ephemeral, true);",
    "      assert.match(msg.params.developerInstructions, /不执行命令、不调用外部工具、不委派/);",
    "      reply({thread:{id:'thread-1'}}); break;",
    "    case 'turn/start':",
    '      assert.equal(state++, 5); assert.equal(msg.params.threadId, "thread-1");',
    '      assert.equal(msg.params.input[0].text, "$trace-subsystem\\n只读任务");',
    '      assert.deepEqual(msg.params.input[1], {type:"skill", name:skills[2].name, path:skills[2].path});',
    "      send({id:88, method:'item/requestApproval', params:{}});",
    "      break;",
    '    default:',
    '      assert.equal(state++, 6); assert.equal(msg.id, 88); assert.equal(msg.error.code, -32601);',
    '      // Notifications may be emitted before the response.',
    "      send({method:'item/completed', params:{turnId:'turn-1',item:{type:'agentMessage',text:'只读结果'}}});",
    "      send({method:'turn/completed',params:{turn:{id:'turn-1',status:'completed'}}});",
    "      send({id:5,result:{turn:{id:'turn-1'}}});",
    '  }',
    '}',
    'if (!stallAfterInit) assert.ok(state === 4 || state === 7);',
  ].join('\n'));
  return { cwd, root, mock, skills, errors };
}
const codex = (f, args = [], input) => cli('codex-skill.mjs', [f.cwd, '--codex-bin', f.mock, ...args], input);
test('codex: default, zh, and custom plugin error filtering do not cross-contaminate', t => {
  const f = codexFixture(t);
  const cases = [
    [[], [f.skills[0]], [f.errors[0]]],
    [['--plugin', 'work-like-a-magpie-zh@magpie-local'], [f.skills[1]], [f.errors[1]]],
    [['--plugin', 'other@local'], f.skills.slice(2), [f.errors[2]]],
  ];
  for (const [args, skills, expectedErrors] of cases) {
    const actual = JSON.parse(good(codex(f, args)));
    assert.deepEqual(actual, { client: 'mock-codex', source: 'installed-plugin',
      skills, errors: expectedErrors });
  }
});
test('codex: process-only root inventory filters both skills and errors by extra root', t => {
  const f = codexFixture(t);
  const actual = JSON.parse(good(codex(f, ['--plugin', f.skills[1].pluginId, '--installed-skills', f.root])));
  assert.deepEqual(actual, { client: 'mock-codex', source: 'process-extra-root',
    skills: f.skills.slice(2), errors: [f.errors[3]] });
});
test('codex: explicit read-only skill turn, server request denial and early events', t => {
  const f = codexFixture(t);
  const output = good(codex(f, ['--installed-skills', f.root, '--skill', 'trace-subsystem'], '只读任务\n'));
  const [inventory, turn, text, completed] = output.trim().split(/\r?\n/);
  assert.equal(JSON.parse(inventory).skills.length, 2);
  assert.deepEqual(JSON.parse(turn), { turn: 'turn-1', selection: {
    type: 'skill', name: f.skills[2].name, path: f.skills[2].path,
  } });
  assert.equal(text, '只读结果');
  assert.equal(completed, 'turn/completed: completed');
});
test('codex: stalled server fails cleanly on bounded --timeout', t => {
  const f = codexFixture(t, { stallAfterInit: true });
  bad(codex(f, ['--timeout', '250']), /timed out after 250ms/);
});
test('codex rejects missing task or disabled skill', t => {
  const f = codexFixture(t);
  for (const [name, input] of [['trace-subsystem', ''], ['disabled', '只读任务']]) {
    bad(codex(f, ['--installed-skills', f.root, '--skill', name], input),
      /Provide a task and select exactly one enabled, discovered skill/);
  }
});

test('commit-msg accepts valid ZH, EN, and standard system commits', t => {
  const dir = temp(t);
  const zhFile = path.join(dir, 'zh.txt');
  write(zhFile, [
    'feat(plugins): 补充提交规范骨架与拆提交正反例',
    '',
    '触发来源：',
    '- 维护者批准方案 C 规范化升级。',
    '',
    '变更与取舍理由：',
    '- 改前仅有一句长描述；改后提供四段式骨架与拆分判据。',
    '',
    '实跑验证：',
    '- `node ./acceptance/check-format.mjs` → exit 0。',
    '',
    '未测范围：',
    '- 无',
    '',
    'Co-authored-by: Codex <267193182+codex@users.noreply.github.com>',
    '# Please enter the commit message',
  ].join('\n'));
  good(cli('check-commit-msg.mjs', [zhFile]));

  const enMsg = [
    'refactor(memory)!: enforce four-section commit template',
    '',
    'Trigger:',
    'issue #12',
    'Rationale:',
    'Before: vague bullets.',
    'After: structured four-section body.',
    'Verification:',
    'Result: node --test ./acceptance/scripts.test.mjs -> exit 0',
    'Untested: none',
  ].join('\n');
  good(cli('check-commit-msg.mjs', ['--stdin'], enMsg));

  for (const sys of ['Merge branch \'main\' into feat', 'Revert "feat: old"', 'fixup! prev', 'squash! prev', 'amend! prev']) {
    good(cli('check-commit-msg.mjs', ['--stdin'], sys + '\n'));
  }
});

test('commit-msg fails cleanly on missing file or extra --help arguments', t => {
  const dir = temp(t);
  bad(cli('check-commit-msg.mjs', [path.join(dir, 'nope.txt')]), /无法按 UTF-8 读取/);
  const usage = cli('check-commit-msg.mjs', ['--help', 'extra']);
  assert.equal(usage.status, 2);
  assert.match(usage.stderr, /Usage:/);
});

test('commit-msg accepts short free-form bodies, without certifying their semantic sufficiency', () => {
  const samples = [
    'fix(parser): 保留空字段\n\n空字段被丢弃导致列错位。保留空字符串而非跳列；node --test parser.test.mjs 退出 0，去掉修复复跑退出 1。',
    'fix(parser): preserve empty fields\n\nDropped empty fields shifted columns. Keep empty strings rather than skip columns; node --test parser.test.mjs exited 0, removing the fix made it exit 1.',
    // Nonempty prose can still be semantically inadequate; that judgment belongs to review.
    'fix(parser): preserve empty fields\n\nUpdated as requested.',
    'fix(parser): preserve empty fields\n\nTrigger:\nRationale:\nVerification:\nUntested:',
    'fix(parser): preserve empty fields\n\nX',
  ];
  for (const sample of samples) {
    for (const eol of ['\n', '\r\n']) {
      good(cli('check-commit-msg.mjs', ['--stdin'], sample.replaceAll('\n', eol) + eol));
    }
    good(cli('check-commit-msg.mjs', ['--path', 'src/parser.mjs', '--stdin'], sample));
  }
});

test('commit-msg rejects invalid or vague subjects, missing blank line, and empty strict bodies', () => {
  bad(cli('check-commit-msg.mjs', ['--stdin'], 'update files\n'), /Conventional Commits/);
  bad(cli('check-commit-msg.mjs', ['--stdin'], 'chore: update files\n\nFree-form note.\n'), /过于笼统/);
  bad(cli('check-commit-msg.mjs', ['--stdin'], 'fix(guard): 避免自匹配误报\n直接写正文\n'), /空行/);
  const subject = 'fix(parser): preserve empty fields';
  for (const body of [
    '',
    '\n\n',
    '\n\n  \t\n',
    '\n\n# Please enter the commit message\n',
    '\n\n# ------------------------ >8 ------------------------\nDiff is not a body.\n',
    '\n\nSigned-off-by: Synthetic User <test@example.invalid>\n',
  ]) {
    for (const eol of ['\n', '\r\n']) {
      bad(cli('check-commit-msg.mjs', ['--stdin'], (subject + body).replaceAll('\n', eol)), /缺少非空提交正文/);
    }
  }
  good(cli('check-commit-msg.mjs', ['--stdin'], subject + '\n\nKeep empty fields.\n\nSigned-off-by: Synthetic User <test@example.invalid>\n'));
});

test('format reports SKILL.md bytes before and after trimming without enforcing a byte cap', t => {
  const fixture = formatFixture(t);
  const original = read(fixture.entry);
  const bloated = original + '\n' + '中文说明'.repeat(250) + '\n';
  assert.ok(Buffer.byteLength(bloated, 'utf8') > 3000);
  write(fixture.entry, bloated);
  assert.ok(good(check(fixture)).includes(names[0] + '=' + Buffer.byteLength(bloated, 'utf8') + ' B'));
  const trimmed = original + '\n' + '中文说明'.repeat(100) + '\n';
  assert.ok(Buffer.byteLength(trimmed, 'utf8') <= 3000);
  write(fixture.entry, trimmed);
  assert.ok(good(check(fixture)).includes(names[0] + '=' + Buffer.byteLength(trimmed, 'utf8') + ' B'));
});

test('commit-msg tiered validation: relaxed plain docs/meta vs fail-closed strict escalation and bad flags', t => {
  const dir = temp(t);
  const relaxedSubject = 'docs(readme): 更新安装示例\n';
  // Relaxed tier accepts subject-only (flag before or after target) and optional free-form body.
  good(cli('check-commit-msg.mjs', ['--path', 'README.md', '--stdin'], relaxedSubject));
  good(cli('check-commit-msg.mjs', ['--stdin', '--path', './README.md'], relaxedSubject + '\nFree-form note.\n'));
  good(cli('check-commit-msg.mjs', ['--path', 'LICENSE', '--path', 'research\\note.md', '--stdin'], 'chore: 补充说明与许可证格式\n'));
  good(cli('check-commit-msg.mjs', ['--path', 'docs/guide.txt', '--stdin'], 'style(docs): 统一文档空行格式\n'));

  // Escalates to Strict tier (rejects subject-only) for code, plugins, AGENTS.md, acceptance, specs, etc.
  for (const strictPath of [
    'plugins/work-like-a-magpie/skills/scope-change/SKILL.md',
    'AGENTS.md',
    'subdir/agents.md',
    'acceptance/check-format.mjs',
    'docs/specs/spec.md',
    'spec.md',
    'docs/specs/guide.md',
    '../README.md',
    '/README.md',
    'docs/',
    'specs/overview.md',
    'src/app.mjs',
    '.githooks/commit-msg',
    '.agents/plugins/marketplace.json',
    '.github/workflows/ci.yml',
  ]) {
    bad(
      cli('check-commit-msg.mjs', ['--path', strictPath, '--stdin'], relaxedSubject),
      /缺少非空提交正文/,
    );
  }

  // Breaking marker (!) and non-relaxed type (feat) escalate to Strict even on README.md.
  bad(cli('check-commit-msg.mjs', ['--path', 'README.md', '--stdin'], 'docs!: 重写文档结构\n'), /缺少非空提交正文/);
  bad(cli('check-commit-msg.mjs', ['--path', 'README.md', '--stdin'], 'docs(readme)!: 重写安装章节\n'), /缺少非空提交正文/);
  bad(cli('check-commit-msg.mjs', ['--path', 'README.md', '--stdin'], 'feat(readme): 新增安装示例\n'), /缺少非空提交正文/);

  // Relaxed tier still rejects empty messages and vague subjects.
  bad(cli('check-commit-msg.mjs', ['--path', 'README.md', '--stdin'], '\n'), /不能为空/);
  bad(cli('check-commit-msg.mjs', ['--path', 'README.md', '--stdin'], 'docs: 更新文档\n'), /过于笼统/);

  // Standalone invocation without paths stays Strict (fail-closed).
  bad(cli('check-commit-msg.mjs', ['--stdin'], relaxedSubject), /缺少非空提交正文/);

  // --paths-file: rename pair containing AGENTS.md escalates to Strict; plain docs pass Relaxed; empty file stays Strict.
  const mixedPaths = path.join(dir, 'mixed-paths.txt');
  write(mixedPaths, 'README.md\nAGENTS.md\n');
  bad(cli('check-commit-msg.mjs', ['--paths-file', mixedPaths, '--stdin'], relaxedSubject), /缺少非空提交正文/);

  const docPaths = path.join(dir, 'doc-paths.txt');
  write(docPaths, 'README.md\nresearch/note.md\n');
  good(cli('check-commit-msg.mjs', ['--paths-file', docPaths, '--stdin'], relaxedSubject));

  const emptyPaths = path.join(dir, 'empty-paths.txt');
  write(emptyPaths, '\n');
  bad(cli('check-commit-msg.mjs', ['--paths-file', emptyPaths, '--stdin'], relaxedSubject), /缺少非空提交正文/);

  bad(cli('check-commit-msg.mjs', ['--paths-file', path.join(dir, 'missing-paths.txt'), '--stdin'], relaxedSubject), /无法按 UTF-8 读取路径清单/);

  // Bad flags / missing flag values exit 2 with Usage:
  for (const badArgs of [
    ['--unknown', '--stdin'],
    ['--path'],
    ['--stdin', '--path'],
    ['--paths-file'],
    ['--stdin', '--paths-file'],
  ]) {
    const res = cli('check-commit-msg.mjs', badArgs, relaxedSubject);
    assert.equal(res.status, 2, badArgs.join(' ') + ': ' + res.stderr);
    assert.match(res.stderr, /Usage:/);
  }
});

test('commit-msg hook extracts staged renames (both old and new paths) into tiered validator', t => {
  const repo = temp(t);
  const git = (...args) => {
    const r = spawnSync('git', args, { cwd: repo, encoding: 'utf8', windowsHide: true });
    assert.equal(r.status, 0, args.join(' ') + ': ' + r.stderr);
    return r;
  };
  git('init');
  git('config', 'core.autocrlf', 'false');
  git('config', 'user.name', 'Test User');
  git('config', 'user.email', 'test@example.invalid');
  fs.mkdirSync(path.join(repo, 'acceptance'));
  fs.mkdirSync(path.join(repo, '.githooks'));
  fs.copyFileSync(path.join(acceptance, 'check-commit-msg.mjs'), path.join(repo, 'acceptance', 'check-commit-msg.mjs'));
  fs.copyFileSync(path.join(acceptance, '..', '.githooks', 'commit-msg'), path.join(repo, '.githooks', 'commit-msg'));
  write(path.join(repo, 'AGENTS.md'), '# Agents\n');
  write(path.join(repo, 'README.md'), '# Readme\n');
  git('add', '.');
  git('commit', '-m', 'chore: init repo');

  // Rename AGENTS.md -> notes.md: old path AGENTS.md MUST force Strict even though new path is plain .md.
  git('mv', 'AGENTS.md', 'notes.md');
  const msgFile = path.join(repo, 'msg.txt');
  write(msgFile, 'docs(notes): 重命名文档说明\n');
  const hookRes = spawnSync('sh', [path.join(repo, '.githooks', 'commit-msg'), msgFile], {
    cwd: repo, encoding: 'utf8', windowsHide: true,
  });
  if (hookRes.error && hookRes.error.code === 'ENOENT') { t.skip('sh unavailable'); return; }
  assert.equal(hookRes.status, 1, hookRes.stdout + hookRes.stderr);
  assert.match(hookRes.stderr, /缺少非空提交正文/);
  write(msgFile, 'docs(notes): 重命名文档说明\n\n调整文档入口名称；链接检查 exit 0。\n');
  const strictOk = spawnSync('sh', [path.join(repo, '.githooks', 'commit-msg'), msgFile], {
    cwd: repo, encoding: 'utf8', windowsHide: true,
  });
  assert.equal(strictOk.status, 0, strictOk.stdout + strictOk.stderr);
  write(msgFile, 'docs(notes): 重命名文档说明\n');

  // Rename README.md -> guide.md (unstaging AGENTS.md rename first): both old and new are plain docs -> Relaxed passes.
  git('reset', 'HEAD', '--');
  fs.renameSync(path.join(repo, 'notes.md'), path.join(repo, 'AGENTS.md'));
  git('mv', 'README.md', 'guide.md');
  const okHook = spawnSync('sh', [path.join(repo, '.githooks', 'commit-msg'), msgFile], {
    cwd: repo, encoding: 'utf8', windowsHide: true,
  });
  assert.equal(okHook.status, 0, okHook.stdout + okHook.stderr);
});

test('blind-pack builds isolated before/after dirs, strips non-blind files and .git, and prints diff stat', t => {
  const root = temp(t);
  const repo = path.join(root, 'repo');
  const outDir = path.join(root, 'blind-pack');
  fs.mkdirSync(repo);
  const git = (...args) => {
    const r = spawnSync('git', args, { cwd: repo, encoding: 'utf8', windowsHide: true });
    assert.equal(r.status, 0, args.join(' ') + ': ' + r.stderr);
    return r;
  };
  git('init');
  git('config', 'core.autocrlf', 'false');
  git('config', 'user.name', 'Test User');
  git('config', 'user.email', 'test@example.invalid');

  fs.mkdirSync(path.join(repo, 'research'));
  fs.mkdirSync(path.join(repo, 'acceptance'));
  fs.mkdirSync(path.join(repo, '.githooks'));
  fs.mkdirSync(path.join(repo, 'src'));
  write(path.join(repo, 'research', 'note.md'), '# Research\n');
  write(path.join(repo, 'acceptance', 'README.md'), '# Acceptance\n');
  write(path.join(repo, 'acceptance', 'keep.txt'), 'keep\n');
  write(path.join(repo, 'LESSONS.md'), '# Lessons\n');
  write(path.join(repo, '.githooks', 'commit-msg'), '#!/bin/sh\n');
  write(path.join(repo, 'src', 'app.txt'), 'before\n');
  git('add', '.');
  git('commit', '-m', 'chore: baseline');

  // Modify tracked file in working tree without committing.
  write(path.join(repo, 'src', 'app.txt'), 'before\nafter\n');

  const out = good(cli('make-blind-pack.mjs', ['HEAD', repo, outDir], undefined, { cwd: repo }));
  assert.match(out, /blind-pack OK/);
  assert.match(out, /\.git count: 0/);
  assert.match(out, /src\/app\.txt/);

  for (const side of ['before', 'after']) {
    const base = path.join(outDir, side);
    assert.ok(fs.existsSync(base));
    for (const stripped of ['.git', 'research', path.join('acceptance', 'README.md'), 'LESSONS.md']) {
      assert.equal(fs.existsSync(path.join(base, stripped)), false, side + '/' + stripped + ' should be stripped');
    }
    assert.ok(fs.existsSync(path.join(base, '.githooks', 'commit-msg')), side + '/.githooks/commit-msg should remain testable');
    assert.equal(read(path.join(base, 'acceptance', 'keep.txt')), 'keep\n');
  }
  assert.equal(read(path.join(outDir, 'before', 'src', 'app.txt')), 'before\n');
  assert.equal(read(path.join(outDir, 'after', 'src', 'app.txt')), 'before\nafter\n');

  // Git ref mode for both before and after (identical trees -> exit 0, no differences).
  const outDirRef = path.join(root, 'blind-pack-ref');
  const refOut = good(cli('make-blind-pack.mjs', ['HEAD', 'HEAD', outDirRef], undefined, { cwd: repo }));
  assert.match(refOut, /blind-pack OK/);
  assert.match(refOut, /\.git count: 0/);
  assert.match(refOut, /\(no differences\)/);

  // Non-empty out-dir is refused.
  bad(cli('make-blind-pack.mjs', ['HEAD', repo, outDir], undefined, { cwd: repo }), /已存在且非空/);

  // --help and bad args exit cleanly.
  const help = cli('make-blind-pack.mjs', ['--help'], undefined, { cwd: repo });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Usage:/);
  const badArgs = cli('make-blind-pack.mjs', ['HEAD'], undefined, { cwd: repo });
  assert.equal(badArgs.status, 2);
  assert.match(badArgs.stderr, /Usage:/);
});
