"""Reduce archived GitHub metadata and blueprint DOT to a preview-only snapshot."""

import argparse
from collections import Counter
from datetime import datetime, timedelta, timezone
import hashlib
import json
from pathlib import Path
import re


def require(condition, message):
    if not condition:
        raise ValueError(message)


def timestamp(value):
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    require(parsed.tzinfo is not None, f"Timestamp has no timezone: {value}")
    return parsed.astimezone(timezone.utc)


def unique_records(records, key):
    require(isinstance(records, list) and records, f"Empty or invalid {key} records")
    require(len({record[key] for record in records}) == len(records), f"Duplicate {key}")


def blueprint_snapshot(html):
    match = re.search(r"\.renderDot\(`(.*?)`\)", html, re.S)
    require(match is not None, "Published blueprint DOT is missing")
    dot = match.group(1)
    declarations = re.findall(r'(?:^|;)\s*"([^"\n]+)"\s*\[([^]]+)\]', dot)
    edges = re.findall(r'"([^"\n]+)"\s*->\s*"([^"\n]+)"', dot)
    nodes = []
    for name, attributes in declarations:
        attrs = {
            key: quoted or bare
            for key, quoted, bare in re.findall(
                r'(\w+)\s*=\s*(?:"([^"]*)"|([^\s,\]]+))', attributes
            )
        }
        shape, border, fill = (attrs.get(key) for key in ("shape", "color", "fillcolor"))
        require(shape in {"box", "ellipse"}, f"Unknown node kind: {name}")
        require(border in {None, "green", "darkgreen", "#FFAA33"}, f"Unknown border: {name}")
        require(fill in {None, "#B0ECA3", "#1CAC78"}, f"Unknown fill: {name}")
        if border == "darkgreen":
            state = "mathlib"
        elif fill:
            require(border == "green", f"Filled node has unexpected border: {name}")
            state = "definition" if shape == "box" else "proof"
        elif border == "green":
            state = "statement"
        else:
            state = "unmarked"
        nodes.append({
            "id": name,
            "kind": "definition" if shape == "box" else "result",
            "state": state,
        })
    unique_records(nodes, "id")
    require(len(edges) == len(set(edges)), "Duplicate dependency edge")
    names = {node["id"] for node in nodes}
    require(all(endpoint in names for edge in edges for endpoint in edge), "Missing graph node")
    # Fail on a changed DOT serialization instead of silently publishing a partial graph.
    remaining = re.sub(r'^\s*strict digraph\s+""\s*\{|\}\s*$', "", dot)
    remaining = re.sub(r"\b(?:graph|node|edge)\s*\[[^]]*\];", "", remaining)
    remaining = re.sub(r'"[^"\n]+"\s*->\s*"[^"\n]+"\s*(?:\[[^]]*\])?;', "", remaining)
    remaining = re.sub(r'"[^"\n]+"\s*\[[^]]*\];', "", remaining)
    require(not remaining.strip(), "Unparsed DOT statement")
    counts = dict(Counter(node["state"] for node in nodes))
    kinds = dict(Counter(node["kind"] for node in nodes))
    return {
        "url": "https://aminsaied.github.io/thesis-lean/blueprint/dep_graph_document.html",
        "nodes": nodes,
        "counts": counts,
        "kinds": kinds,
        "edges": len(edges),
    }


def generate(source_dir, captured_at):
    captured = timestamp(captured_at)
    sources = {}
    fingerprints = {}
    for name in ("issues", "pulls", "labels", "commits", "blueprint", "code"):
        suffix = "html" if name == "blueprint" else "json"
        path = source_dir / f"metrics-{name}-source.{suffix}"
        raw = path.read_bytes()
        fingerprints[name] = hashlib.sha256(raw).hexdigest()
        sources[name] = raw.decode() if suffix == "html" else json.loads(raw)
    issues, pulls, labels, commits = (sources[name] for name in ("issues", "pulls", "labels", "commits"))
    code = sources["code"]
    require(isinstance(code["workingTree"], bool), "Missing source snapshot kind")
    require(re.fullmatch(r"[0-9a-f]{40}", code["revision"]), "Invalid source base revision")
    require(re.fullmatch(r"[0-9a-f]{64}", code["manifestSha256"]), "Invalid source manifest hash")
    require(timestamp(code["capturedAt"]) <= captured, "Source captured after metrics cutoff")
    require(code["date"] == code["capturedAt"][:10], "Source date does not match capture")
    for key in ("files", "lines", "libraryFiles", "libraryLines", "bookFiles", "bookLines", "rootFiles", "rootLines"):
        require(type(code[key]) is int and code[key] > 0, f"Invalid source count: {key}")
    require(all(type(area["lines"]) is int and area["lines"] >= 0 for area in code["areas"]), "Invalid source area count")
    for records, key in ((issues, "number"), (pulls, "number"), (labels, "name"), (commits, "sha")):
        unique_records(records, key)
    require(not ({item["number"] for item in issues} & {item["number"] for item in pulls}), "PRs included in issues")
    label_names = {label["name"] for label in labels}
    for issue in issues:
        require(isinstance(issue["comments"], int) and issue["comments"] >= 0, "Invalid comment count")
        require(set(issue["labels"]) <= label_names, "Issue label missing from inventory")
    for item in issues + pulls:
        require(item["state"] in {"open", "closed"}, "Unknown issue/PR state")
        created = timestamp(item["created_at"])
        require(created <= captured, "Item created after capture")
        if item["closed_at"]:
            require(created <= timestamp(item["closed_at"]) <= captured, "Invalid closing date")
    for pull in pulls:
        if pull["merged_at"]:
            require(pull["state"] == "closed", "Merged PR is open")
            require(timestamp(pull["created_at"]) <= timestamp(pull["merged_at"]) <= captured, "Invalid merge date")
    events = {
        "commits": [timestamp(item["committed_at"]) for item in commits],
        "pulls": [timestamp(item["created_at"]) for item in pulls],
        "issues": [timestamp(item["created_at"]) for item in issues],
    }
    require(all(value <= captured for dates in events.values() for value in dates), "Future event")
    first = min(value for dates in events.values() for value in dates).date()
    week = first - timedelta(days=first.weekday())
    weeks = []
    while week <= captured.date():
        end = week + timedelta(days=7)
        weeks.append({
            "start": week.isoformat(),
            "through": min(end - timedelta(days=1), captured.date()).isoformat(),
            **{name: sum(value.date() < end for value in dates) for name, dates in events.items()},
        })
        week = end
    require(all(weeks[-1][name] == len(dates) for name, dates in events.items()), "Timeline total mismatch")
    custom_labels = [label for label in labels if not label["default"]]
    namespaces = ("agent", "type", "topic", "area", "status", "role")
    require(
        all(label["name"].partition(":")[0] in namespaces and ":" in label["name"] for label in custom_labels),
        "Unknown custom-label namespace",
    )
    groups = [
        {
            "namespace": namespace,
            "labels": [
                {"name": label["name"], "issues": sum(label["name"] in issue["labels"] for issue in issues)}
                for label in custom_labels if label["name"].startswith(f"{namespace}:")
            ],
        }
        for namespace in namespaces
    ]
    return {
        "capturedAt": captured_at,
        "repository": "aminsaied/thesis-lean",
        "inputSha256": fingerprints,
        "totals": {
            "commits": len(commits),
            "issues": len(issues),
            "openIssues": sum(item["state"] == "open" for item in issues),
            "pulls": len(pulls),
            "mergedPulls": sum(bool(item["merged_at"]) for item in pulls),
            "openPulls": sum(item["state"] == "open" for item in pulls),
            "issueComments": sum(item["comments"] for item in issues),
            "labels": len(labels),
            "customLabels": len(custom_labels),
        },
        "weeks": weeks,
        "labelGroups": groups,
        "blueprint": blueprint_snapshot(sources["blueprint"]),
        "source": code,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, required=True)
    parser.add_argument("--captured-at", required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    result = generate(args.source_dir, args.captured_at)
    source = result["source"]
    require(sum(area["lines"] for area in source["areas"]) == source["libraryLines"], "Source areas mismatch")
    require(source["libraryLines"] + source["bookLines"] + source["rootLines"] == source["lines"], "Source total mismatch")
    require(source["libraryFiles"] + source["bookFiles"] + source["rootFiles"] == source["files"], "File total mismatch")
    args.output.write_text(json.dumps(result, indent=2) + "\n")
    print(json.dumps({"output": str(args.output), "totals": result["totals"], "blueprint": result["blueprint"]["counts"]}, indent=2))
