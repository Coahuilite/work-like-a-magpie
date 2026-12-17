#!/usr/bin/env node
// Author-side evidence only. Never turn a path hint into a review verdict.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const usage = 'Usage: node ./acceptance/preflight.mjs --base <commit> [--tests]';
// A partial clone can fetch missing objects even for a local diff.
const offlineEnv = { ...process.env, GIT_NO_LAZY_FETCH: '1', GIT_ALLOW_PROTOCOL: '' };
const options = { cwd, env: offlineEnv, encoding: 'utf8', windowsHide: true };

function git(...args) {
  const result = spawnSync('git', args, options);
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.trim() || 'Git ' + args[0] + ' failed');
  return result.stdout;
}

function resolveCommit(ref) {
  return git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}').trim();
}

function snapshot() {
  // Disable rename detection so both original and new paths count towards coverage.
  const changes = git('status', '--porcelain=v1', '--no-renames', '-z', '--untracked-files=all')
    .split('\0').filter(Boolean);
  return { head: resolveCommit('HEAD'), changes };
}

function scope(files) {
  const touched = new Map();
  let scripts = 0, plugins = 0;
  for (const file of files) {
    if (/^acceptance\/[^/]+\.mjs$/.test(file)) scripts++;
    if (file.startsWith('plugins/')) plugins++;
    const match = /^plugins\/work-like-a-magpie(-zh)?\/(.+)$/.exec(file);
    if (!match) continue;
    const [, suffix, relative] = match;
    if (!touched.has(relative)) touched.set(relative, new Set());
    touched.get(relative).add(suffix ? 'zh' : 'en');
  }
  const oneSided = [];
  for (const [file, languages] of touched) {
    if (languages.size === 1) oneSided.push({ file, changed: [...languages][0] });
  }
  return { paths: files.size, plugins, scripts, oneSided };
}

function run(...args) {
  const result = spawnSync(process.execPath, args, options);
  if (result.error) throw result.error;
  if (result.status !== 0) process.stderr.write(result.stdout + result.stderr);
  return { command: ['node', ...args].join(' '), exit: result.status, signal: result.signal };
}

function collect(ref, forceTests) {
  if (git('rev-parse', '--show-prefix').trim()) throw new Error('Expected a WLAM repository root');
  const base = resolveCommit(ref);
  const before = snapshot();
  const committed = git('diff', '--no-renames', '--name-only', '-z', base, before.head, '--')
    .split('\0').filter(Boolean);
  const files = new Set([...committed, ...before.changes.map(line => line.slice(3))]);
  const diff = scope(files);
  const checks = [run('./acceptance/check-format.mjs')];
  if (forceTests || diff.scripts) checks.push(run('--test', './acceptance/scripts.test.mjs'));

  const after = snapshot();
  const moved = before.head !== after.head || before.changes.join('\0') !== after.changes.join('\0');
  const tree = moved ? 'changed-during-run' : before.changes.length ? 'dirty' : 'clean';
  console.log(JSON.stringify({
    base, head: before.head, candidate: tree === 'clean' ? before.head : null, tree,
    diff, node: process.version, checks,
  }, null, 2));
  if (moved || checks.some(check => check.exit !== 0)) process.exitCode = 1;
}

try {
  const { values } = parseArgs({ options: {
    base: { type: 'string' }, tests: { type: 'boolean' }, help: { type: 'boolean' },
  } });
  if (values.help) console.log(usage);
  else if (!values.base) throw new Error(usage);
  else collect(values.base, values.tests);
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
