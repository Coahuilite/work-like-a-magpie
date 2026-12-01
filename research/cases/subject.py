"""A small in-memory settings patcher for a synthetic handoff exercise."""
import json
import sys


def update_settings(previous, patch):
    result = dict(previous)
    items = patch.get("items", [])
    result["items"] = list(dict.fromkeys(items))
    if "label" in patch:
        result["label"] = patch["label"].strip()
    return result


if __name__ == "__main__":
    previous_settings, requested_changes = (json.loads(value) for value in sys.argv[1:])
    print(json.dumps(update_settings(previous_settings, requested_changes)))
