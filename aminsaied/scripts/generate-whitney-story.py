#!/usr/bin/env python3
"""Extract one type-resolved coefficient from the pinned Whitney payload."""

import argparse
from hashlib import sha256
from itertools import product
import json
from pathlib import Path
import runpy


ROOT = Path(__file__).resolve().parents[1]
HELPERS = runpy.run_path(str(ROOT / "scripts/generate-whitney-lab.py"))
require = HELPERS["require"]
partitions = HELPERS["partitions"]


def main(path):
    payload = path.read_bytes()
    require(sha256(payload).hexdigest() == HELPERS["PAYLOAD_SHA256"],
            "Wrong source payload SHA-256")
    profiles = [shape for shape in partitions(6) if len(shape) == 3]
    coefficients = {}
    expected = set(product(partitions(6), partitions(3)))
    for line in payload.splitlines():
        row = json.loads(line)
        if (row["kind"], row["degree"], row["blocks"]) != ("extended", 6, 3):
            continue
        require(
            row["format_version"] == 1
            and row["rank"] == 3
            and row["characteristic"] == 0
            and row["convention"] == "positive_rank"
            and row["calculation"] == "signed_plethysm"
            and row["nonzero_only"] is False,
            "Unexpected calculation or coverage convention",
        )
        values = row["coefficients"]
        labels = [(tuple(item["lambda"]), tuple(item["mu"])) for item in values]
        require(len(labels) == len(set(labels)) and set(labels) == expected,
                "Incomplete or duplicate coefficient coverage")
        require(all(type(item["multiplicity"]) is int
                    and 0 <= item["multiplicity"] <= 2**53 - 1 for item in values),
                "Multiplicities must be exact JavaScript-safe nonnegative integers")
        profile = tuple(row["block_type"] or ())
        require(profile not in coefficients, "Duplicate block profile")
        coefficients[profile] = next(
            item["multiplicity"] for item in values
            if item["lambda"] == [5, 1] and item["mu"] == [2, 1]
        )
    require(set(coefficients) == {(), *profiles}, "Missing block profiles or total")
    require(coefficients[()] == sum(coefficients[profile] for profile in profiles),
            "Type contributions do not recover the total")
    require([coefficients[profile] for profile in profiles] == [1, 2, 1],
            "The narrative's three-way split changed")
    result = {
        "formatVersion": 1,
        "sourceSha256": HELPERS["PAYLOAD_SHA256"],
        "degree": 6,
        "blocks": 3,
        "lambda": [5, 1],
        "mu": [2, 1],
        "multiplicity": coefficients[()],
        "contributions": [
            {"profile": profile, "multiplicity": coefficients[profile]}
            for profile in profiles
        ],
    }
    output = ROOT / "src/components/WhitneyStory/coefficient.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(result, separators=(",", ":")) + "\n")
    print(f"Wrote {output.stat().st_size} bytes: one coefficient, three complete type contributions.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("payload", type=Path)
    main(parser.parse_args().payload)
