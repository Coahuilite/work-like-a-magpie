#!/usr/bin/env node
// Zero-dependency builder for isolated blind-observation before/after packs.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const USAGE = 'Usage: node ./acceptance/make-blind-pack.mjs <before-ref> <after-ref-or-dir> <out-dir>';
const STRIP_PATHS = ['.git', 'research', path.join('acceptance', 'README.md'), 'LESSONS.md'];

function usageFail() {
  console.error(USAGE);
  process.exit(2);
}

function inside(root, target) {
  const rel = path.relative(root, target);
  return rel === '' || (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel));
}

function verifyGitTree(ref, cwd) {
  if (!ref || ref.startsWith('-')) {
    throw new Error('无效的 git ref: ' + ref);
  }
  const check = spawnSync('git', ['rev-parse', '--verify', '--quiet', ref + '^{tree}'], {
    cwd,
    encoding: 'utf8',
    windowsHide: true,
  });
  if (check.error) throw check.error;
  if (check.status !== 0) {
    throw new Error('找不到 git tree/ref: ' + ref);
  }
}

function exportGitRef(ref, destDir, cwd) {
  const archived = spawnSync('git', ['archive', '--format=tar', ref], {
    cwd,
    encoding: null,
    maxBuffer: 256 * 1024 * 1024,
    windowsHide: true,
  });
  if (archived.error) throw archived.error;
  if (archived.status !== 0) {
    const detail = archived.stderr ? archived.stderr.toString('utf8').trim() : 'git archive 失败';
    throw new Error(`git archive ${ref} 失败: ${detail}`);
  }
  fs.mkdirSync(destDir, { recursive: true });
  const extracted = spawnSync('tar', ['-xf', '-', '-C', destDir], {
    input: archived.stdout,
    encoding: 'utf8',
    windowsHide: true,
  });
  if (extracted.error) throw extracted.error;
  if (extracted.status !== 0) {
    throw new Error(`tar 解包 ${ref} 失败: ${(extracted.stderr ?? '').trim()}`);
  }
}

function copyDirectoryExcludingGit(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  fs.cpSync(srcDir, destDir, {
    recursive: true,
    verbatimSymlinks: true,
    filter: src => path.basename(src) !== '.git',
  });
}

function stripNonBlind(rootDir) {
  for (const rel of STRIP_PATHS) {
    fs.rmSync(path.join(rootDir, rel), { recursive: true, force: true });
  }
}

function countDotGit(dir) {
  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.name === '.git') count += 1;
    if (entry.isDirectory()) count += countDotGit(full);
  }
  return count;
}

const args = process.argv.slice(2);
if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
  console.log(USAGE);
  process.exit(0);
}
if (args.length !== 3 || args.some(arg => !arg || arg === '--help' || arg === '-h' || arg.startsWith('-'))) {
  usageFail();
}

const [beforeRef, afterInput, outArg] = args;
const outDir = path.resolve(outArg);
const repoCwd = process.cwd();

try {
  if (fs.existsSync(outDir)) {
    if (!fs.statSync(outDir).isDirectory()) {
      throw new Error('输出路径已存在且不是目录: ' + outDir);
    }
    if (fs.readdirSync(outDir).length > 0) {
      throw new Error('输出目录已存在且非空: ' + outDir);
    }
  }

  const afterIsDir = fs.existsSync(afterInput) && fs.statSync(afterInput).isDirectory();
  if (afterIsDir) {
    const realAfter = fs.realpathSync(afterInput);
    if (inside(realAfter, outDir)) {
      throw new Error('输出目录不得位于源目录内部: ' + outDir);
    }
  }

  verifyGitTree(beforeRef, repoCwd);
  if (!afterIsDir) {
    verifyGitTree(afterInput, repoCwd);
  }

  const beforeDir = path.join(outDir, 'before');
  const afterDir = path.join(outDir, 'after');
  fs.mkdirSync(outDir, { recursive: true });

  exportGitRef(beforeRef, beforeDir, repoCwd);
  if (afterIsDir) {
    copyDirectoryExcludingGit(afterInput, afterDir);
  } else {
    exportGitRef(afterInput, afterDir, repoCwd);
  }

  stripNonBlind(beforeDir);
  stripNonBlind(afterDir);

  const gitCount = countDotGit(outDir);
  if (gitCount !== 0) {
    throw new Error(`盲包中仍残留 ${gitCount} 个 .git 条目`);
  }

  const diffResult = spawnSync(
    'git',
    ['-c', 'core.autocrlf=false', 'diff', '--no-index', '--stat', 'before', 'after'],
    { cwd: outDir, encoding: 'utf8', windowsHide: true },
  );
  if (diffResult.error) throw diffResult.error;
  if (diffResult.status !== 0 && diffResult.status !== 1) {
    throw new Error(`git diff --no-index 失败 (exit ${diffResult.status}): ${(diffResult.stderr ?? '').trim()}`);
  }

  console.log('blind-pack OK');
  console.log('before: ' + beforeDir);
  console.log('after: ' + afterDir);
  console.log('.git count: ' + gitCount);
  const statOut = (diffResult.stdout ?? '').trimEnd();
  console.log(statOut || '(no differences)');
} catch (err) {
  console.error('blind-pack FAIL: ' + (err?.message ?? err));
  process.exit(1);
}
