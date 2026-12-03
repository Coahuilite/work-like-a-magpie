#!/usr/bin/env node
// Zero-dependency commit-msg validator enforcing Conventional Commits subject
// and the four-section permanent-memory commit body (ZH or EN).
import fs from 'node:fs';

const SYSTEM_PREFIX = /^(?:Merge |Revert "|fixup! |squash! |amend! )/;
const SUBJECT_RE = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(?:\([a-z0-9][a-z0-9._/-]*\))?!?: (.+)$/;
const VAGUE_SUBJECT_RE = /^(?:(?:update|fix|change|modify|edit|clean|cleanup|misc|wip|tmp|temp)(?:\s+(?:files?|stuff|things?|issues?|code|docs?|misc))?\.?|(?:更新|修改|修复|整理|提交)(?:文件|代码|文档|问题)?[。.]?)$/i;
const TRAILER_RE = /^(?:Co-authored-by|Signed-off-by|Reviewed-by|Acked-by|Tested-by|Reported-by|Suggested-by|Fixes|Closes|Refs|Change-Id|BREAKING CHANGE):\s+\S/i;

const SECTIONS = [
  { key: 'trigger', label: '触发来源 / Trigger', re: /^(?:触发来源|trigger(?:\s+source)?)(?:[（(][^）)]*[）)])?\s*[:：]\s*(.*)$/i },
  { key: 'rationale', label: '变更与取舍理由 / Rationale', re: /^(?:变更与取舍(?:理由)?|(?:changes?|change)\s*(?:&|and)\s*(?:trade-?off\s+)?rationale|rationale)(?:[（(][^）)]*[）)])?\s*[:：]\s*(.*)$/i },
  { key: 'verification', label: '实跑验证 / Verification', re: /^(?:实跑验证|(?:commands?\s+run\s*(?:&|and)\s*)?verification)(?:[（(][^）)]*[）)])?\s*[:：]\s*(.*)$/i },
  { key: 'untested', label: '未测范围 / Untested', re: /^(?:未测范围|untested(?:\s+scope)?)(?:[（(][^）)]*[）)])?\s*[:：]\s*(.*)$/i },
];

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

function validateCommitMessage(raw) {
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
    const summary = subjectMatch[2].trim();
    if ([...summary].length < 4 || VAGUE_SUBJECT_RE.test(summary)) {
      errors.push('标题摘要过于笼统或过短：' + summary);
    }
  }

  if (lines.length < 2) {
    errors.push('缺少四段式提交正文（触发来源 / 变更与取舍理由 / 实跑验证 / 未测范围）');
    return errors;
  }
  const hasBlankAfterSubject = lines[1].trim() === '';
  if (!hasBlankAfterSubject) {
    errors.push('标题与正文之间须保留一个空行');
  }

  const buckets = new Map();
  let current = null;
  for (let i = hasBlankAfterSubject ? 2 : 1; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();
    let matchedSection = null;
    for (const sec of SECTIONS) {
      const m = sec.re.exec(trimmed);
      if (m) {
        matchedSection = { sec, inline: m[1].trim() };
        break;
      }
    }
    if (matchedSection) {
      current = matchedSection.sec.key;
      if (!buckets.has(current)) buckets.set(current, []);
      if (matchedSection.inline) buckets.get(current).push(matchedSection.inline);
      continue;
    }
    if (TRAILER_RE.test(trimmed)) {
      current = null;
      continue;
    }
    if (current && trimmed) {
      const content = trimmed.replace(/^[-*+]\s*/, '').trim();
      if (content) buckets.get(current).push(content);
    }
  }

  for (const sec of SECTIONS) {
    if (!buckets.has(sec.key)) {
      errors.push('缺少必填正文段：' + sec.label);
    } else if (buckets.get(sec.key).length === 0) {
      errors.push('必填正文段不能为空（无内容请显式写“无”或“none”）：' + sec.label);
    }
  }
  return errors;
}

const args = process.argv.slice(2);
if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
  console.log('Usage: node ./acceptance/check-commit-msg.mjs <commit-msg-file | --stdin>');
  process.exit(0);
}
if (args.length !== 1) {
  console.error('Usage: node ./acceptance/check-commit-msg.mjs <commit-msg-file | --stdin>');
  process.exit(2);
}

let raw;
try {
  const buf = args[0] === '--stdin' ? fs.readFileSync(0) : fs.readFileSync(args[0]);
  raw = new TextDecoder('utf-8', { fatal: true }).decode(buf);
} catch (err) {
  console.error('commit-msg FAIL: 无法按 UTF-8 读取提交消息：' + (err?.message ?? err));
  process.exit(1);
}

const errors = validateCommitMessage(raw);
if (errors.length) {
  console.error('commit-msg FAIL:');
  for (const err of errors) console.error('  - ' + err);
  process.exit(1);
}
console.log('commit-msg OK');
