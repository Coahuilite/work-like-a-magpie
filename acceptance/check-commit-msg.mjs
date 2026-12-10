#!/usr/bin/env node
// Zero-dependency commit-msg validator enforcing Conventional Commits subject
// and nonempty body structure for strict commits, not semantic sufficiency.
import fs from 'node:fs';

const SYSTEM_PREFIX = /^(?:Merge |Revert "|fixup! |squash! |amend! )/;
const SUBJECT_RE = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(?:\([a-z0-9][a-z0-9._/-]*\))?(!)?: (.+)$/;
const RELAXED_TYPES = new Set(['docs', 'chore', 'style']);
const ROOT_META_FILES = new Set(['license', '.gitignore', '.gitattributes']);
const EXCLUDED_DOC_PREFIXES = ['plugins/', 'acceptance/', '.githooks/', '.agents/', '.github/'];
const EXCLUDED_DOC_BASENAMES = new Set(['agents.md', 'spec.md']);
const VAGUE_SUBJECT_RE = /^(?:(?:update|fix|change|modify|edit|clean|cleanup|misc|wip|tmp|temp)(?:\s+(?:files?|stuff|things?|issues?|code|docs?|misc))?\.?|(?:更新|修改|修复|整理|提交)(?:文件|代码|文档|问题)?[。.]?)$/i;
const TRAILER_RE = /^(?:Co-authored-by|Signed-off-by|Reviewed-by|Acked-by|Tested-by|Reported-by|Suggested-by|Fixes|Closes|Refs|Change-Id|BREAKING CHANGE):\s+\S/i;

function stripGitComments(raw) {
  const clean = raw.replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/);
  const kept = [];
  for (const line of lines) {
    if (/^#\s*-{8,}\s*>8\s*-{8,}/.test(line)) break;
    if (line.startsWith('#')) continue;
    kept.push(line);
  }
  while (kept.length && kept[kept.length - 1].trim() === '') kept.pop();
  return kept;
}

const USAGE = 'Usage: node ./acceptance/check-commit-msg.mjs [--paths-file <file>] [--path <path>...] <commit-msg-file | --stdin>';

function normalizePath(rawPath) {
  return rawPath.trim().replace(/\\/g, '/').replace(/^(?:\.\/)+/, '');
}

function isRelaxedPath(rawPath) {
  const norm = normalizePath(rawPath);
  if (!norm || norm.startsWith('/') || norm.endsWith('/') || norm.split('/').includes('..')) {
    return false;
  }
  const lower = norm.toLowerCase();
  if (!lower.includes('/') && ROOT_META_FILES.has(lower)) {
    return true;
  }
  if (!/\.(?:md|txt)$/.test(lower)) return false;
  for (const prefix of EXCLUDED_DOC_PREFIXES) {
    if (lower.startsWith(prefix)) return false;
  }
  if (lower.startsWith('specs/') || lower.includes('/specs/')) return false;
  const basename = lower.includes('/') ? lower.slice(lower.lastIndexOf('/') + 1) : lower;
  if (basename === '.md' || basename === '.txt' || EXCLUDED_DOC_BASENAMES.has(basename)) {
    return false;
  }
  return true;
}

function validateCommitMessage(raw, paths = []) {
  const lines = stripGitComments(raw);
  const errors = [];
  if (!lines.length || !lines[0].trim()) {
    return ['提交消息不能为空'];
  }
  const subject = lines[0].trim();
  if (SYSTEM_PREFIX.test(subject)) {
    return [];
  }

  const subjectMatch = SUBJECT_RE.exec(subject);
  if (!subjectMatch) {
    errors.push('标题须符合 Conventional Commits：<type>(<scope>): <一句话说明>（破坏性变更用 ! 标记）');
  } else {
    const summary = subjectMatch[3].trim();
    if ([...summary].length < 4 || VAGUE_SUBJECT_RE.test(summary)) {
      errors.push('标题摘要过于笼统或过短：' + summary);
    }
  }

  const isRelaxed = Boolean(
    subjectMatch &&
    paths.length > 0 &&
    RELAXED_TYPES.has(subjectMatch[1]) &&
    !subjectMatch[2] &&
    paths.every(isRelaxedPath)
  );
  if (isRelaxed) {
    return errors;
  }

  if (lines.length > 1 && lines[1].trim() !== '') {
    errors.push('标题与正文之间须保留一个空行');
  }
  // Structural check only: recognized Git trailers are not body text.
  // No section names, keywords, or minimum body length establish semantic sufficiency.
  if (!lines.slice(1).some(line => line.trim() && !TRAILER_RE.test(line.trim()))) {
    errors.push('严格档缺少非空提交正文');
  }
  return errors;
}

function usageFail() {
  console.error(USAGE);
  process.exit(2);
}

const args = process.argv.slice(2);
if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
  console.log(USAGE);
  process.exit(0);
}

const cliPaths = [];
const pathsFiles = [];
const targets = [];
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === '--path') {
    if (i + 1 >= args.length) usageFail();
    cliPaths.push(args[++i]);
  } else if (arg === '--paths-file') {
    if (i + 1 >= args.length) usageFail();
    pathsFiles.push(args[++i]);
  } else if (arg === '--stdin') {
    targets.push({ type: 'stdin' });
  } else if (arg.startsWith('-')) {
    usageFail();
  } else {
    targets.push({ type: 'file', file: arg });
  }
}

if (targets.length !== 1) {
  usageFail();
}

const suppliedPaths = [...cliPaths];
for (const pf of pathsFiles) {
  try {
    const content = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(pf));
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed) suppliedPaths.push(trimmed);
    }
  } catch (err) {
    console.error('commit-msg FAIL: 无法按 UTF-8 读取路径清单：' + (err?.message ?? err));
    process.exit(1);
  }
}

let raw;
try {
  const target = targets[0];
  const buf = target.type === 'stdin' ? fs.readFileSync(0) : fs.readFileSync(target.file);
  raw = new TextDecoder('utf-8', { fatal: true }).decode(buf);
} catch (err) {
  console.error('commit-msg FAIL: 无法按 UTF-8 读取提交消息：' + (err?.message ?? err));
  process.exit(1);
}

const errors = validateCommitMessage(raw, suppliedPaths);
if (errors.length) {
  console.error('commit-msg FAIL:');
  for (const err of errors) console.error('  - ' + err);
  process.exit(1);
}
console.log('commit-msg OK (structure only)');
