"""Reproduce the compact exhibits from read-only local checkouts of pinned sources."""

import argparse
import csv
import io
import json
import subprocess
from collections import Counter
from pathlib import Path

COMMITS = {
    "chessfly": "c33db9f6fe3d672c89af2d3ddad84c3dc15b976e",
    "connectometwin": "2e6ddbfeedad17c5faa0ff6b3293badbf8152748",
    "physics-residual-aqa": "dfd867a5d24b0d89f33c710bb0b545657e814742",
    "domain-randomized-ippo-cyber-defense": "84c245b596d6bb7acb09253294aa1a60b1b8dde3",
}


def source(root, repo, path):
    return subprocess.check_output(
        ["git", "-C", str(root / repo), "show", f"{COMMITS[repo]}:{path}"], text=True
    )


def csv_rows(root, repo, path):
    return list(csv.DictReader(io.StringIO(source(root, repo, path))))


def json_data(root, repo, path):
    return json.loads(source(root, repo, path))


def connectome_snapshot(root):
    repo = "connectometwin"
    base = "connectometwin/web/data/"
    index = json_data(root, repo, base + "index.json")
    refits = json_data(root, repo, base + "refits.json")
    differences = json_data(root, repo, base + "diffs.json")
    return {
        "versions": [
            {"id": key, "name": index["names"][key], "fly": index["fly"][key]}
            for key in index["versions"]
        ],
        "differences": [
            {
                "pair": key,
                "counts": {kind: len(items) for kind, items in data.items() if isinstance(items, list)},
            }
            for key, data in differences.items()
        ],
        "refits": [
            {"pair": key, "zeroShot": data["error_zero_shot"], "refit": data["error_after_refit"]}
            for key, data in refits.items()
        ],
    }


def family(name):
    if name in {"EPG", "PEN1", "PEN2", "PEG", "Delta7", "ER"}:
        return name
    normalized = name.lower()
    if "pen1" in normalized or "pen_a" in normalized:
        return "PEN1"
    if "pen2" in normalized or "pen_b" in normalized:
        return "PEN2"
    if name.startswith("ER"):
        return "ER"
    if name.startswith("EPG"):
        return "EPG"
    return None


def compass_snapshot(root):
    repo = "chessfly"
    base = "new_study/"
    neurons = {
        row["bodyId"]: family(row["type"])
        for row in csv_rows(root, repo, base + "raw/hemibrain_hd_neurons.csv")
    }
    groups = Counter(group for group in neurons.values() if group)
    weights = Counter()
    for row in csv_rows(root, repo, base + "raw/hemibrain_hd_edges.csv"):
        origin = neurons.get(row["bodyId_pre"])
        destination = neurons.get(row["bodyId_post"])
        if origin and destination:
            weights[origin, destination] += int(row["weight"])
    samples = csv_rows(root, repo, base + "results/fig3d_weight_scale_curve.csv")
    return {
        "families": groups,
        "synapses": [
            {"source": origin, "target": destination, "weight": weight}
            for (origin, destination), weight in sorted(weights.items())
        ],
        "responses": [
            {
                "fly": row["fly"],
                "seed": int(row["seed"]),
                "scale": float(row["scale"]),
                "error": float(row["err"]),
            }
            for row in samples
        ],
    }


def pose_snapshot(root):
    repo = "physics-residual-aqa"
    phases = csv_rows(root, repo, "results/figures/figure_2_phase_medians.csv")
    poses = csv_rows(root, repo, "results/pose_error.csv") + csv_rows(
        root, repo, "results/pose_error_nsaqa.csv"
    )
    selected_phases = []
    for case in phases:
        model = case["model"]
        phase = case["phase"]
        rows = [
            row for row in poses
            if row["model"] == model and row["phase"] == phase
            and row["status"] == "measured" and row["joint"] != "head"
            and not row["joint"].startswith("mid_")
        ]
        # Select the most fully measured frame. The source order breaks ties.
        occurrences = Counter(row["image"] for row in rows)
        example = next(iter(occurrences.most_common(1)), ("", 0))[0]
        points = [
            {
                "joint": row["joint"],
                "label": [round(float(row["hand_x"]), 2), round(float(row["hand_y"]), 2)],
                "prediction": [round(float(row["pred_x"]), 2), round(float(row["pred_y"]), 2)],
            }
            for row in rows
            if row["image"] == example
            and all(row[name] for name in ("hand_x", "hand_y", "pred_x", "pred_y"))
        ]
        selected_phases.append(
            {
                "model": model, "phase": phase, "n": int(case["n_joint_errors"]),
                "median": float(case["median_px"]), "frame": example, "points": points,
            }
        )
    return selected_phases


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_root", type=Path, help="directory with the four read-only Git checkouts")
    args = parser.parse_args()
    output = Path(__file__).resolve().parents[1] / "src/data/evidence"
    output.mkdir(parents=True, exist_ok=True)
    data = {
        "reconstructions": connectome_snapshot(args.source_root),
        "chessfly": compass_snapshot(args.source_root),
        "aqa": pose_snapshot(args.source_root),
        "defense-seeds": json_data(
            args.source_root,
            "domain-randomized-ippo-cyber-defense",
            "results/paper_multiseed_results.json",
        )["raw"],
    }
    for name, value in data.items():
        (output / f"{name}.json").write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()
