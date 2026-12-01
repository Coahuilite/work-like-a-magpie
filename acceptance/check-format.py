# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "skills-ref @ git+https://github.com/agentskills/agentskills.git@83021e2be457a9b6679148719c1f6074f0ad975e#subdirectory=skills-ref",
#   "jsonschema>=4.18,<5",
#   "markdown-it-py>=3,<5",
# ]
# ///
"""Author-side preflight for this five-skill package; no client or model required."""
import argparse
import json
from pathlib import Path, PureWindowsPath
import subprocess
import sys
from urllib.parse import unquote, urlsplit

from jsonschema import Draft202012Validator
from markdown_it import MarkdownIt
from skills_ref.parser import parse_frontmatter


SCHEMA = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json"
PACKAGE = Path(__file__).resolve().parents[1] / "plugins" / "work-like-a-magpie"


def child(directory, name):
    # Do not let a case-insensitive filesystem silently accept e.g. skill.md.
    for path in directory.iterdir():
        if path.name == name:
            return path
    raise ValueError(f"{directory.name}/: 找不到大小写完全一致的 {name}")


def check_package_paths(root):
    pending, seen = [root], set()
    while pending:
        directory = pending.pop()
        if directory in seen:
            continue
        seen.add(directory)
        for entry in directory.iterdir():
            target = entry.resolve(strict=True)
            if not target.is_relative_to(root):
                raise ValueError(f"{entry.relative_to(root)}: 解析后位于插件根以外")
            if target.is_dir():
                pending.append(target)


def check_skill(directory, markdown):
    entry = child(directory, "SKILL.md")
    if not entry.is_file():
        raise ValueError(f"{directory.name}/SKILL.md: 入口必须是普通文件")
    # Same entry point as 'skills-ref validate'; use the pinned author environment.
    subprocess.run([sys.executable, "-X", "utf8", "-m", "skills_ref.cli", "validate", directory.name],
                   cwd=directory.parent, check=True)
    metadata, body = parse_frontmatter(entry.read_text(encoding="utf-8"))
    if metadata["name"] != directory.name or not body.strip():
        raise ValueError(f"{directory.name}/SKILL.md: 名称须与目录完全一致，且须有操作正文")

    # These are bundled document links, not target-project paths in code examples.
    for block in markdown.parse(body):
        for token in block.children or ():
            link = token.attrGet("href") or token.attrGet("src")
            if not link:
                continue
            url = urlsplit(link)
            if url.scheme and url.scheme != "file" and not PureWindowsPath(link).drive:
                continue  # An external URL is not a bundled resource.
            path = unquote(url.path)
            if not path and not url.netloc:
                continue  # Same-document anchor.
            if url.scheme or url.netloc or Path(path).is_absolute() or PureWindowsPath(path).anchor:
                raise ValueError(f"{directory.name}/SKILL.md: 随附材料须使用技能内的相对路径")
            target = (directory / path).resolve()
            if not target.is_relative_to(directory.resolve()) or not target.exists():
                raise ValueError(f"{directory.name}/SKILL.md: 随附引用 {path} 未指向本技能内已有的材料")


def check(root, schema_file):
    schema = json.loads(schema_file.read_text(encoding="utf-8"))
    if schema.get("$id") != SCHEMA:
        raise ValueError("请提供 Agent Plugins 1.0.0 官方 plugin.schema.json")
    check_package_paths(root)
    manifest = json.loads(child(root, "plugin.json").read_text(encoding="utf-8"))
    error = next(Draft202012Validator(schema).iter_errors(manifest), None)
    if error:
        detail = f"不符合官方 Schema 的 {error.validator} 约束"
        if error.validator == "required":
            detail = "缺少必填字段 " + ", ".join(k for k in error.validator_value if k not in error.instance)
        raise ValueError(f"plugin.json {error.json_path}: {detail}")
    print("AP 1.0.0: plugin.json OK", flush=True)

    # Project scope, not requirements imposed on other Agent Plugins.
    skills = child(root, "skills")
    directories = sorted(path for path in skills.iterdir() if path.is_dir())
    if len(directories) != 5 or (root / "mcp.json").exists():
        raise ValueError("本包约定只交付五个技能，不声明 MCP 服务")
    markdown = MarkdownIt("commonmark")
    for directory in directories:
        check_skill(directory, markdown)
    print("5 skills: fixed layout and bundled references OK")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--schema", required=True, type=Path, help="local official 1.0.0 plugin schema")
    cli.add_argument("--package", type=Path, default=PACKAGE, help="package root (source or installed copy)")
    args = cli.parse_args()
    try:
        check(args.package.resolve(strict=True), args.schema)
    except subprocess.CalledProcessError as error:
        sys.exit(error.returncode)
    except (ValueError, OSError, RuntimeError) as error:
        sys.exit(str(error))
