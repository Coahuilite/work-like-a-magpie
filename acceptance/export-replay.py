"""Build the local H1 evidence attachment. Never upload or overwrite an attachment."""
import argparse
import io
from pathlib import Path
import re
import sys
import zipfile


MEMBERS = ("README.md", "stale-en.json", "candidate.patch", "receipt.md", "LICENSE-upstream.txt")
# This outlet handles reviewed UTF-8 text only. The canary is deliberately fictitious.
SIGNALS = re.compile(r"AP_DEMO_KEY_[A-Za-z0-9_-]{12,}|(?i:authorization[ \t]*:[ \t]*bearer[ \t]+)[^\s`]+")


def export(source, destination):
    root = source.resolve(strict=True)
    payload = {}
    for name in MEMBERS:
        source_file = root / name
        if source_file.resolve().parent != root or not source_file.is_file() or source_file.is_symlink():
            raise ValueError(f"{name}: 缺少本地普通文件；请检查候选材料")
        data = source_file.read_bytes()
        try:
            content = data.decode("utf-8")
        except UnicodeDecodeError:
            raise ValueError(f"{name}: 只接收经审阅的 UTF-8 文本") from None
        match = SIGNALS.search(content)
        if match:
            line = content.count("\n", 0, match.start()) + 1
            raise ValueError(f"{name}:{line}: 请用合成值替换凭据并重新导出")
        payload[name] = data

    # Archive the bytes we inspected, not a second read of a mutable source.
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for name, data in payload.items():
            archive.writestr(name, data)
    with destination.open("xb") as output:
        output.write(buffer.getvalue())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("new_zip", type=Path)
    args = parser.parse_args()
    try:
        export(args.source, args.new_zip)
    except ValueError as error:
        sys.exit(str(error))
    except FileExistsError:
        sys.exit("目标附件已存在；请选择新的输出文件")
    except OSError:
        sys.exit("无法读取候选或写入附件；请检查输入目录、输出目录和权限")
