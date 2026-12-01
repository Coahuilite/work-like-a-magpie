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
const names = ['alpha', 'beta', 'gamma', 'delta', 'epsilon'];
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
function cli(script, args, input) {
  const result = spawnSync(process.execPath, [path.join(acceptance, script), ...args], {
    input, encoding: 'utf8', timeout: 20_000, windowsHide: true,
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

function formatFixture(t, dir = path.join(temp(t), 'plugin')) {
  fs.mkdirSync(dir);
  const manifest = path.join(dir, 'plugin.json');
  json(manifest, {
    $schema: schemaId, name: 'sample.plugin', version: '1.0.0', description: 'Sample',
    author: { name: 'Writer', email: 'writer@example.invalid' },
    homepage: 'https://example.invalid', repository: 'https://example.invalid/repo',
    license: 'MIT', keywords: ['sample'], extensions: { 'example.client': { enabled: true } },
  });
  const skills = path.join(dir, 'skills');
  fs.mkdirSync(skills);
  for (const name of names) {
    const skill = path.join(skills, name);
    fs.mkdirSync(skill);
    write(path.join(skill, 'SKILL.md'), ['---', 'name: ' + name, 'description: Valid skill',
      '---', '', '# Heading', 'Instructions.', ''].join('\n'));
  }
  const entry = path.join(skills, 'alpha', 'SKILL.md');
  const refs = path.join(skills, 'alpha', 'references');
  fs.mkdirSync(refs);
  const ref = path.join(refs, 'guide.md');
  const image = path.join(refs, 'diagram (one).svg');
  write(image, '<svg xmlns="http://www.w3.org/2000/svg"/>');
  // CRLF, plain/quoted/folded/literal values, one metadata map, comments,
  // Chinese encoded anchor, repeated headings, fenced and inline examples.
  write(entry, [
    '---', '# A comment', 'name: "alpha" # exact name',
    'description: >-', '  A folded first line', '  and a second line.',
    "license: 'MIT'", 'compatibility: |', '  Works offline.',
    'metadata:', "  author: 'It''s a sample'", '  version: "1.0\\u0030"',
    'allowed-tools: Read Bash', '---', '',
    '# **Quick** ' + backtick + 'Start' + backtick, '## 中文标题',
    '## Repeat', '## Repeat',
    '[local](#quick-start) [中文](#中文标题) [repeat](#repeat-1)',
    '[guide](references/guide.md#' + encodeURIComponent('另一个标题') + ')',
    '[English](references/guide.md#english-title)',
    '![diagram](<references/diagram (one).svg> "Diagram")',
    '[external](https://example.invalid/AP/H1) [mail](mailto:user@example.invalid)',
    backtick + '[ignored](missing.md)' + backtick,
    backtick.repeat(3) + 'md', '[ignored](missing.md)', backtick.repeat(3),
    '~~~md', '[ignored](missing.md)', '~~~', '',
  ].join('\r\n'));
  write(ref, '# 另一个标题\n## English Title\n[back](#另一个标题)\n[web](https://example.invalid/H1)\n');
  return { dir, manifest, skills, entry, refs, ref };
}
const format = (...args) => cli('check-format.mjs', args);
const check = fixture => format('--package', fixture.dir);
const changeManifest = (fixture, mutate) => {
  const manifest = JSON.parse(read(fixture.manifest));
  mutate(manifest);
  json(fixture.manifest, manifest);
};
const append = (file, line) => fs.appendFileSync(file, '\n' + line + '\n');

test('format: compliant five-skill package, including Chinese and duplicate anchors', t => {
  const fixture = formatFixture(t);
  const output = good(check(fixture));
  assert.match(output, /plugin\.json OK/);
  assert.match(output, /5 skills OK/);
});
test('format: explicit packages are all checked', t => {
  const first = formatFixture(t);
  const second = formatFixture(t);
  const output = good(format('--package', first.dir, '--package', second.dir));
  assert.equal((output.match(/5 skills OK/g) ?? []).length, 2);
  changeManifest(second, manifest => { delete manifest.name; });
  bad(format('--package', first.dir, '--package', second.dir), /缺少必填字段 name/);
});
test('format: explicit official schema and actual external constraints', t => {
  const fixture = formatFixture(t);
  const schema = path.join(temp(t), 'schema.json');
  const str = { type: 'string' };
  // The applicable constraints of the official AP 1.0.0 schema.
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
  good(check(fixture)); // Inbuilt project contract accepts a string author.
  bad(format('--package', fixture.dir, '--schema', schema), /外部 Schema.*author.*object/);
  json(schema, { $id: 'https://wrong.example/schema' });
  bad(format('--package', fixture.dir, '--schema', schema), /\$id/);
});

const formatFailures = [
  ['missing name', f => changeManifest(f, m => { delete m.name; }), /缺少必填字段 name/],
  ['unknown manifest field', f => changeManifest(f, m => { m.unexpected = true; }), /未定义字段 unexpected/],
  ['bad schema identifier', f => changeManifest(f, m => { m.$schema = 'wrong'; }), /\$schema.*须严格等于/],
  ['invalid plugin name', f => changeManifest(f, m => { m.name = 'bad--name'; }), /plugin\.json\.name.*pattern/],
  ['bad standard field type', f => changeManifest(f, m => { m.keywords = ['ok', 5]; }), /keywords\[1\].*string/],
  ['bad extension value', f => changeManifest(f, m => { m.extensions = { bad: 'value' }; }), /extensions\.bad.*object/],
  ['mcp.json', f => write(path.join(f.dir, 'mcp.json'), '{}'), /mcp\.json.*MCP/],
  ['wrong skill count', f => fs.mkdirSync(path.join(f.skills, 'zeta')), /正好包含 5 个技能目录/],
  ['wrong entry case', f => fs.renameSync(f.entry, path.join(path.dirname(f.entry), 'skill.md')), /大小写完全一致的 SKILL\.md/],
  ['wrong plugin manifest case', f => fs.renameSync(f.manifest, path.join(f.dir, 'Plugin.json')), /大小写完全一致的 plugin\.json/],
  ['missing description', f => write(f.entry, '---\nname: alpha\n---\n# Instructions\n'), /description 必填/],
  ['mismatched skill name', f => write(f.entry, read(f.entry).replace('name: "alpha"', 'name: wrong')), /name 与目录名须完全一致/],
  ['description is not a string', f => write(f.entry, '---\nname: alpha\ndescription: true\n---\n# Instructions\n'), /description 必填/],
  ['description over length', f => write(f.entry, '---\nname: alpha\ndescription: ' + 'a'.repeat(1025) + '\n---\ntext\n'), /description.*1024/],
  ['unknown frontmatter field', f => write(f.entry, read(f.entry).replace('name: "alpha"', 'unexpected: value\r\nname: "alpha"')), /未定义字段 unexpected/],
  ['non-string compatibility', f => write(f.entry, '---\nname: alpha\ndescription: ok\ncompatibility: 45\n---\ntext\n'), /compatibility.*字符串/],
  ['nested metadata', f => write(f.entry, '---\nname: alpha\ndescription: ok\nmetadata:\n  key:\n    nested: value\n---\ntext\n'), /metadata.*一层/],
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
  test('replay rejects ' + token.split(' ')[0].replace(/AP_DEMO_KEY_.*/, 'demo key'), t => {
    const fixture = replayFixture(t);
    write(path.join(fixture.source, 'receipt.md'), 'Safe line\n' + token + '\n');
    const result = replay(fixture);
    bad(result, /receipt\.md:2: 请用合成值替换凭据/);
    assert.equal(fs.existsSync(fixture.target), false);
    const secret = token.includes('Bearer ') ? token.split('Bearer ')[1] : token;
    assert.ok(!(result.stderr + result.stdout).includes(secret));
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

function codexFixture(t) {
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
  const errors = ['work-like-a-magpie: warning', 'unrelated: warning'];
  write(mock, [
    "import assert from 'node:assert/strict';",
    "import { createInterface } from 'node:readline';",
    "assert.deepEqual(process.argv.slice(2), ['--no-daemon', 'app-server', '--stdio']);",
    'const cwd = ' + JSON.stringify(cwd) + ';',
    'const root = ' + JSON.stringify(root) + ';',
    'const skills = ' + JSON.stringify(skills) + ';',
    'const errors = ' + JSON.stringify(errors) + ';',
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
    'assert.ok(state === 4 || state === 7);',
  ].join('\n'));
  return { cwd, root, mock, skills, errors };
}
const codex = (f, args = [], input) => cli('codex-skill.mjs', [f.cwd, '--codex-bin', f.mock, ...args], input);
test('codex: default and selected plugin inventory', t => {
  const f = codexFixture(t);
  for (const [args, skill] of [[[], f.skills[0]], [['--plugin', f.skills[1].pluginId], f.skills[1]]]) {
    const actual = JSON.parse(good(codex(f, args)));
    assert.deepEqual(actual, { client: 'mock-codex', source: 'installed-plugin',
      skills: [skill], errors: [f.errors[0]] });
  }
});
test('codex: process-only root inventory overrides plugin filter', t => {
  const f = codexFixture(t);
  const actual = JSON.parse(good(codex(f, ['--plugin', f.skills[1].pluginId, '--installed-skills', f.root])));
  assert.deepEqual(actual, { client: 'mock-codex', source: 'process-extra-root',
    skills: f.skills.slice(2), errors: [f.errors[0]] });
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
test('codex rejects missing task or disabled skill', t => {
  const f = codexFixture(t);
  for (const [name, input] of [['trace-subsystem', ''], ['disabled', '只读任务']]) {
    bad(codex(f, ['--installed-skills', f.root, '--skill', name], input),
      /Provide a task and select exactly one enabled, discovered skill/);
  }
});
