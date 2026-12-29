"""All rows are synthetic. Later rows never enter fit()."""
import argparse
import json
from pathlib import Path
from statistics import mean

from sklearn.linear_model import LinearRegression

from forecast import Artifact, Trip

# (orders ahead at checkout, kilometres, eventual minutes), oldest first.
TRAIN = [
    (0, 1, 11), (1, 3, 19), (3, 1, 17), (4, 4, 28),
    (2, 2, 18), (0, 5, 23), (6, 1, 23), (2, 4, 24),
]
# The express service opened after the training window.
REPLAY = [
    ("standard", 1, 1, 13), ("standard", 1, 2, 16),
    ("standard", 2, 3, 21), ("standard", 2, 4, 24),
    ("express", 3, 5, 20),
]


def fit() -> Artifact:
    model = LinearRegression().fit([[q, km] for q, km, _ in TRAIN], [m for _, _, m in TRAIN])
    return Artifact(features="queue_orders,km/v1", revision="eta-1",
                    intercept=round(float(model.intercept_), 6),
                    per_order=round(float(model.coef_[0]), 6),
                    per_km=round(float(model.coef_[1]), 6))


def evaluate(model: Artifact, rows=REPLAY) -> dict:
    results = {}
    for group in ("all", "standard", "express"):
        pairs = [(abs(20 - y), abs(model.predict(Trip(queue=q, km=km)) - y))
                 for kind, q, km, y in rows if group in ("all", kind)]
        results[group] = {
            "n": len(pairs),
            "old": mean(p[0] for p in pairs) if pairs else None,
            "new": mean(p[1] for p in pairs) if pairs else None,
        }
    # A deliberately small classroom gate. Absence is not a zero error.
    ok = all(v["n"] >= 2 and v["new"] <= v["old"] for v in results.values())
    return {"slices": results, "decision": "eligible for review" if ok else "hold"}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", type=Path, help="create a new local candidate, never overwrite")
    args = parser.parse_args()
    candidate = fit()
    print(candidate.model_dump_json())
    print(json.dumps(evaluate(candidate), indent=2))
    if args.write:
        with args.write.open("x") as f:
            f.write(candidate.model_dump_json(indent=2) + "\n")
