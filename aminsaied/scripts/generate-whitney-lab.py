#!/usr/bin/env python3
"""Export the small Whitney playground fixture from the pinned degree-14 JSONL.

Usage: python3 scripts/generate-whitney-lab.py /path/to/decompositions.jsonl
Only Python's standard library is needed; no Sage calculation is performed.
"""

import argparse
from collections import Counter
from hashlib import sha256
from itertools import permutations, product
import json
from math import factorial
from pathlib import Path
import runpy


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "src/components/WhitneyLab/data.json"
PAYLOAD_SHA256 = "d5b6a3409f74618d8be20185a4dccfc88f109a0191bcc7c06565470021954ed9"
DATA_COMMIT = "9b07038363146872a8d8430fe09ff5f3d10655b6"
SYMMETRIC = runpy.run_path(str(ROOT / "scripts/generate-composition-data.py"))
partitions = SYMMETRIC["partitions"]
character = SYMMETRIC["character"]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def dimension(shape):
    hooks = 1
    for row, width in enumerate(shape):
        for column in range(width):
            hooks *= width - column + sum(
                other > column for other in shape[row + 1 :]
            )
    result, remainder = divmod(factorial(sum(shape)), hooks)
    require(remainder == 0, "Nonintegral hook-length dimension")
    return result


def compact(rows):
    return [
        {
            "partition": row["lambda"],
            "multiplicity": row["multiplicity"],
            "dimension": dimension(row["lambda"]),
        }
        for row in rows
        if row["multiplicity"]
    ]


def total_dimension(rows):
    return sum(row["multiplicity"] * row["dimension"] for row in rows)


def cycle_type(permutation):
    unseen = set(range(1, len(permutation) + 1))
    lengths = []
    while unseen:
        point = min(unseen)
        length = 0
        while point in unseen:
            unseen.remove(point)
            length += 1
            point = permutation[point - 1]
        lengths.append(length)
    return tuple(sorted(lengths, reverse=True))


def main(path):
    payload = path.read_bytes()
    require(sha256(payload).hexdigest() == PAYLOAD_SHA256, "Wrong source payload SHA-256")
    records = {}
    for line in payload.splitlines():
        row = json.loads(line)
        if not (
            row["kind"] == "ordinary" and row["rank"] == 2
            or row["degree"] == 4 and row["blocks"] == 2
        ):
            continue
        require(
            row["format_version"] == 1
            and row["characteristic"] == 0
            and row["convention"] == "positive_rank"
            and row["calculation"] == "signed_plethysm"
            and row["nonzero_only"] is False,
            "Unexpected calculation or coverage convention",
        )
        shapes = partitions(row["degree"])
        expected = (
            set(product(shapes, partitions(row["blocks"])))
            if row["kind"] == "extended"
            else {(shape, None) for shape in shapes}
        )
        actual = [
            (tuple(item["lambda"]), tuple(item["mu"]) if "mu" in item else None)
            for item in row["coefficients"]
        ]
        require(len(actual) == len(set(actual)) and set(actual) == expected,
                "Incomplete or duplicate coefficient coverage")
        require(
            all(
                type(item["multiplicity"]) is int
                and 0 <= item["multiplicity"] <= 2**53 - 1
                for item in row["coefficients"]
            ),
            "Multiplicity is not an exact JavaScript-safe nonnegative integer",
        )
        key = (row["kind"], row["degree"], tuple(row["block_type"] or ()))
        require(key not in records, "Duplicate decomposition")
        records[key] = row["coefficients"]

    rank_two = []
    for degree in range(3, 15):
        total = compact(records["ordinary", degree, ()])
        cores = []
        accumulated = Counter()
        for core in ([3], [2, 2]):
            if sum(core) > degree:
                continue
            profile = core + [1] * (degree - sum(core))
            rows = compact(records["ordinary", degree, tuple(profile)])
            for row in rows:
                accumulated[tuple(row["partition"])] += row["multiplicity"]
            cores.append({
                "core": core,
                "profile": profile,
                "dimension": total_dimension(rows),
                "coefficients": rows,
            })
        require(
            accumulated == Counter({
                tuple(row["partition"]): row["multiplicity"] for row in total
            }),
            f"Type contributions do not sum to the total at degree {degree}",
        )
        # Unsigned Stirling number c(n, n-2): one triple or two disjoint pairs.
        choose_three = factorial(degree) // (6 * factorial(degree - 3))
        choose_four = factorial(degree) // (24 * factorial(degree - 4)) if degree >= 4 else 0
        require(total_dimension(total) == 2 * choose_three + 3 * choose_four,
                f"Wrong rank-two dimension at degree {degree}")
        rank_two.append({
            "degree": degree,
            "blocks": degree - 2,
            "dimension": total_dimension(total),
            "coefficients": total,
            "cores": cores,
        })

    stable = rank_two[4]["coefficients"]
    tails = [row["partition"][1:] for row in stable]
    stable_table = {tuple(row["partition"][1:]): row["multiplicity"] for row in stable}
    for row in rank_two[4:]:
        require(
            {tuple(item["partition"][1:]): item["multiplicity"]
             for item in row["coefficients"]} == stable_table,
            "Rank-two padded table changed from degree seven onward",
        )
    require(
        all(item["partition"][1:] in tails
            for row in rank_two for item in row["coefficients"]),
        "The displayed tails omit an earlier nonzero summand",
    )

    extended = records["extended", 4, (2, 2)]
    sectors = {
        "symmetric": compact([row for row in extended if row["mu"] == [2]]),
        "antisymmetric": compact([row for row in extended if row["mu"] == [1, 1]]),
    }
    require(sectors["symmetric"] == compact(records["ordinary", 4, (2, 2)]),
            "Block invariants do not recover ordinary homology")
    require(all(total_dimension(rows) == 3 for rows in sectors.values()),
            "Unexpected block-sector dimension")

    matchings = (((1, 2), (3, 4)), ((1, 3), (2, 4)), ((1, 4), (2, 3)))
    actions = []
    for permutation in permutations(range(1, 5)):
        ordinary = naive = 0
        for matching in matchings:
            image = tuple(tuple(sorted(permutation[x - 1] for x in block))
                          for block in matching)
            if tuple(sorted(image)) == matching:
                naive += 1
                ordinary += 1 if image[0] == matching[0] else -1
        cycle = cycle_type(permutation)
        for sector, expected_trace in (("symmetric", ordinary), ("antisymmetric", naive)):
            predicted = sum(
                row["multiplicity"] * character(tuple(row["partition"]), cycle)
                for row in sectors[sector]
            )
            require(predicted == expected_trace,
                    f"Interval action disagrees with data: {permutation}, {sector}")
        actions.append({
            "permutation": permutation,
            "ordinaryTrace": ordinary,
            "matchingTrace": naive,
        })

    result = {
        "formatVersion": 1,
        "source": {
            "repository": "aminsaied/composition_factors",
            "commit": DATA_COMMIT,
            "path": "data/whitney-degree14/decompositions.jsonl",
            "sha256": PAYLOAD_SHA256,
            "characteristic": 0,
            "convention": "positive_rank",
            "calculation": "signed_plethysm",
            "coverage": "Complete decompositions; zero coefficients omitted after validation.",
        },
        "sectors": sectors,
        "actions": actions,
        "tails": tails,
        "rankTwo": rank_two,
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(result, separators=(",", ":")) + "\n")
    print(f"Wrote {OUTPUT.stat().st_size:,} bytes: 12 rank-two degrees, "
          "two block sectors, and 24 independently checked interval traces.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("payload", type=Path)
    main(parser.parse_args().payload)
