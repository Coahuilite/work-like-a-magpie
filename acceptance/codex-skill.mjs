#!/usr/bin/env node
// Inspect local Codex skill inventory; optionally submit one read-only skill turn.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { parseArgs } from 'node:util';

const defaultPlugin = 'work-like-a-magpie@magpie-local';
const defaultTimeoutMs = 120_000;
const output = value => console.log(JSON.stringify(value));
const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const toPosix = p => p.replace(/\\/g, '/');

function resolveExisting(file) {
  // Discovery normally returns existing paths. Resolve missing tails the same
  // way Python Path.resolve(strict=False) did, for inventory paths not on disk.
  try { return fs.realpathSync(file); }
  catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
    const absolute = path.resolve(file);
    const parent = path.dirname(absolute);
    return parent === absolute ? absolute : path.join(resolveExisting(parent), path.basename(absolute));
  }
}
function inside(root, target) {
  const relative = path.relative(root, target);
  return relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
}
function matchesError(error, { root, rawRoot, plugin }) {
  const serialized = typeof error === 'string' ? error : JSON.stringify(error);
  if (root) {
    if (error && typeof error === 'object' && typeof error.path === 'string') {
      return inside(root, resolveExisting(error.path));
    }
    const caseInsensitive = process.platform === 'win32' || process.platform === 'darwin';
    const norm = caseInsensitive ? toPosix(serialized).toLowerCase() : toPosix(serialized);
    const candidates = [toPosix(root), rawRoot ? toPosix(path.resolve(rawRoot)) : null]
      .filter(Boolean).map(dir => caseInsensitive ? dir.toLowerCase() : dir);
    return candidates.some(dir => {
      const re = new RegExp('(?:^|[^A-Za-z0-9_.-])' + escapeRegex(dir) + '(?:$|/|[^A-Za-z0-9_.-])');
      return re.test(norm);
    });
  }
  if (error && typeof error === 'object' && typeof error.pluginId === 'string') {
    return error.pluginId === plugin;
  }
  const pluginName = plugin.split('@')[0];
  const exactFull = new RegExp('(?:^|[^a-z0-9_.-])' + escapeRegex(plugin) + '(?:$|[^a-z0-9_-])', 'i');
  const exactName = new RegExp('(?:^|[^a-z0-9_.-])' + escapeRegex(pluginName) + '(?:$|[^a-z0-9_-])', 'i');
  return exactFull.test(serialized) || exactName.test(serialized);
}
function waitForExit(closed, ms) {
  let timer;
  return Promise.race([closed.then(() => true), new Promise(resolve => {
    timer = setTimeout(() => resolve(false), ms);
  })]).finally(() => clearTimeout(timer));
}
function withTimeout(promise, ms, message) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

async function inspect(cwd, options) {
  const rawRoot = options['installed-skills'] ?? null;
  const root = rawRoot ? fs.realpathSync(rawRoot) : null;
  const plugin = options.plugin ?? defaultPlugin;
  const timeoutMs = options.timeout !== undefined ? Number(options.timeout) : defaultTimeoutMs;
  if (!Number.isInteger(timeoutMs) || timeoutMs <= 0) {
    throw new Error('--timeout 须为正整数毫秒值');
  }
  const supplied = options['codex-bin'];
  const bin = supplied && (supplied.includes('/') || supplied.includes('\\') || /\.mjs$/i.test(supplied) || fs.existsSync(supplied))
    ? path.resolve(supplied) : supplied ?? 'codex';
  // A Node script is an executable mock on every OS, including Windows, where
  // spawn cannot execute an .mjs file directly.
  const mock = /\.mjs$/i.test(bin);
  const proc = spawn(mock ? process.execPath : bin,
    [...(mock ? [bin] : []), '--no-daemon', 'app-server', '--stdio'],
    { cwd, stdio: ['pipe', 'pipe', 'inherit'] });
  let spawnError, inputError;
  proc.on('error', error => { spawnError = error; });
  proc.stdin.on('error', error => { inputError = error; });
  const closed = new Promise(resolve => proc.once('close', resolve));
  const lines = createInterface({ input: proc.stdout, crlfDelay: Infinity });
  const iterator = lines[Symbol.asyncIterator]();
  async function send(message) {
    if (spawnError || inputError) throw spawnError ?? inputError;
    await new Promise((resolve, reject) => {
      proc.stdin.write(JSON.stringify(message) + '\n', error => error ? reject(error) : resolve());
    });
  }
  async function nextEvent(deadline) {
    for (;;) {
      const remaining = deadline - Date.now();
      if (remaining <= 0) throw new Error('Codex RPC/turn timed out after ' + timeoutMs + 'ms');
      const line = await withTimeout(
        iterator.next(),
        remaining,
        'Codex RPC/turn timed out after ' + timeoutMs + 'ms',
      );
      if (line.done) throw spawnError ?? new Error('Codex closed its output before completing the request');
      const message = JSON.parse(line.value);
      if (Object.hasOwn(message, 'method') && Object.hasOwn(message, 'id')) {
        await send({ id: message.id, error: { code: -32601, message: 'Read-only replay client' } });
      } else return message;
    }
  }
  async function call(id, method, params, pending = null) {
    const deadline = Date.now() + timeoutMs;
    await send({ id, method, params });
    for (;;) {
      const message = await nextEvent(deadline);
      if (message.id === id) {
        if (Object.hasOwn(message, 'error')) throw new Error(method + ': ' + JSON.stringify(message.error));
        return message.result;
      }
      // Turn notifications can race the turn/start response.
      if (pending) pending.push(message);
    }
  }
  try {
    const hello = await call(1, 'initialize', {
      clientInfo: { name: 'magpie_local_replay', version: '1' },
    });
    await send({ method: 'initialized' });
    if (root) await call(2, 'skills/extraRoots/set', { extraRoots: [root] });
    const list = await call(3, 'skills/list', { cwds: [cwd], forceReload: true });
    if (list.data.length !== 1) throw new Error('skills/list: expected one cwd batch');
    const [batch] = list.data;
    const skills = batch.skills.filter(skill => root
      ? path.dirname(path.dirname(resolveExisting(skill.path))) === root
      : skill.pluginId === plugin);
    output({
      client: hello.userAgent,
      source: root ? 'process-extra-root' : 'installed-plugin',
      skills: skills.map(skill => Object.fromEntries(
        ['name', 'enabled', 'pluginId', 'path'].map(key => [key, skill[key] ?? null]))),
      errors: batch.errors.filter(error => matchesError(error, { root, rawRoot, plugin })),
    });
    if (!options.skill) return;
    process.stdin.setEncoding('utf8');
    let task = '';
    for await (const chunk of process.stdin) task += chunk;
    task = task.trim();
    const matching = skills.filter(skill => skill.enabled && path.basename(path.dirname(skill.path)) === options.skill);
    if (!task || matching.length !== 1) {
      throw new Error('Provide a task and select exactly one enabled, discovered skill.');
    }
    const [chosen] = matching;
    const thread = await call(4, 'thread/start', {
      cwd, ephemeral: true, sandbox: 'read-only', approvalPolicy: 'never',
      developerInstructions: '使用来件所附材料完成本次只读回放。不执行命令、不调用外部工具、不委派。',
    });
    const selection = { type: 'skill', name: chosen.name, path: chosen.path };
    const pending = [];
    const { turn } = await call(5, 'turn/start', {
      threadId: thread.thread.id,
      input: [{ type: 'text', text: '$' + chosen.name + '\n' + task }, selection],
    }, pending);
    output({ turn: turn.id, selection });
    const turnDeadline = Date.now() + timeoutMs;
    for (;;) {
      const msg = pending.length ? pending.shift() : await nextEvent(turnDeadline);
      const params = msg.params ?? {};
      if (msg.method === 'item/completed' && params.turnId === turn.id && params.item.type === 'agentMessage') {
        console.log(params.item.text);
      }
      if (msg.method === 'turn/completed' && params.turn.id === turn.id) {
        const status = params.turn.status;
        console.log('turn/completed:', status);
        if (status !== 'completed') throw new Error(JSON.stringify(params.turn.error ?? status));
        break;
      }
    }
  } finally {
    proc.stdin.end();
    if (!await waitForExit(closed, 10_000)) {
      proc.kill();
      if (!await waitForExit(closed, 2_000)) {
        proc.kill('SIGKILL');
        await closed;
      }
    }
    lines.close();
  }
}

try {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    plugin: { type: 'string' },
    'installed-skills': { type: 'string' },
    skill: { type: 'string' },
    'codex-bin': { type: 'string' },
    timeout: { type: 'string' },
  } });
  if (positionals.length !== 1) {
    throw new Error('用法: node acceptance/codex-skill.mjs <cwd> [--plugin <id>] [--installed-skills <dir>] [--skill <name>] [--codex-bin <path>] [--timeout <ms>]');
  }
  await inspect(fs.realpathSync(positionals[0]), values);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
