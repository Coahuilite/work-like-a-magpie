"""Inspect a local Codex skill inventory; optionally submit one explicit, read-only skill turn."""
import argparse
import json
from pathlib import Path
import subprocess
import sys


PLUGIN = "work-like-a-magpie@magpie-local"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("cwd", type=Path, help="isolated sample project")
parser.add_argument("--installed-skills", type=Path,
                    help="expose an isolated install's skills directory for this process only")
parser.add_argument("--skill", help="invoke one skill by its directory name; read the task from stdin")
args = parser.parse_args()
cwd = args.cwd.resolve(strict=True)
root = args.installed_skills.resolve(strict=True) if args.installed_skills else None
proc = subprocess.Popen(["codex", "--no-daemon", "app-server", "--stdio"], cwd=cwd,
                        stdin=subprocess.PIPE, stdout=subprocess.PIPE, encoding="utf-8")


def send(message):
    proc.stdin.write(json.dumps(message, ensure_ascii=False) + "\n")
    proc.stdin.flush()


def events():
    for line in proc.stdout:
        message = json.loads(line)
        if "method" in message and "id" in message:
            send({"id": message["id"], "error": {"code": -32601, "message": "Read-only replay client"}})
        else:
            yield message
    raise RuntimeError("Codex closed its output before completing the request")


def call(request_id, method, params):
    send({"id": request_id, "method": method, "params": params})
    for message in events():
        if message.get("id") == request_id:
            if "error" in message:
                raise RuntimeError(f"{method}: {message['error']}")
            return message["result"]


try:
    hello = call(1, "initialize", {"clientInfo": {"name": "magpie_local_replay", "version": "1"}})
    send({"method": "initialized"})
    if root:
        call(2, "skills/extraRoots/set", {"extraRoots": [str(root)]})
    batch, = call(3, "skills/list", {"cwds": [str(cwd)], "forceReload": True})["data"]
    if root:
        skills = [s for s in batch["skills"] if Path(s["path"]).resolve().parent.parent == root]
    else:
        skills = [s for s in batch["skills"] if s.get("pluginId") == PLUGIN]
    print(json.dumps({"client": hello["userAgent"],
                      "source": "process-extra-root" if root else "installed-plugin",
                      "skills": [{k: s.get(k) for k in ("name", "enabled", "pluginId", "path")} for s in skills],
                      "errors": [e for e in batch["errors"] if "work-like-a-magpie" in str(e)]},
                     ensure_ascii=False), flush=True)
    if args.skill:
        task = sys.stdin.read().strip()
        matching = [s for s in skills if s["enabled"] and Path(s["path"]).parent.name == args.skill]
        if not task or len(matching) != 1:
            raise SystemExit("Provide a task and select exactly one enabled, discovered skill.")
        chosen, = matching
        thread = call(4, "thread/start", {"cwd": str(cwd), "ephemeral": True, "sandbox": "read-only",
                                           "approvalPolicy": "never",
                                           "developerInstructions": "使用来件所附材料完成本次只读回放。不执行命令、不调用外部工具、不委派。"})
        selection = {"type": "skill", "name": chosen["name"], "path": chosen["path"]}
        turn = call(5, "turn/start", {"threadId": thread["thread"]["id"], "input": [
            {"type": "text", "text": "$" + chosen["name"] + "\n" + task}, selection]})["turn"]
        print(json.dumps({"turn": turn["id"], "selection": selection}, ensure_ascii=False), flush=True)
        for msg in events():
            params = msg.get("params", {})
            if msg.get("method") == "item/completed" and params.get("turnId") == turn["id"]:
                item = params["item"]
                if item["type"] == "agentMessage":
                    print(item["text"], flush=True)
            if msg.get("method") == "turn/completed" and params["turn"]["id"] == turn["id"]:
                status = params["turn"]["status"]
                print("turn/completed:", status, flush=True)
                if status != "completed":
                    raise SystemExit(str(params["turn"].get("error") or status))
                break
finally:
    proc.stdin.close()
    try:
        proc.wait(timeout=10)
    except subprocess.TimeoutExpired:
        proc.terminate()
        proc.wait()
