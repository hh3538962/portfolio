"""Build the small JSON files behind the FIKR case study's Results section.

Reads FIKR_v2 result files (read only) and writes src/data/fikr/*.json.
Needs pandas and openpyxl:  python scripts/build-fikr-data.py [path-to-FIKR_v2]
"""
import json
import sys
from pathlib import Path

import pandas as pd

FIKR = Path(sys.argv[1] if len(sys.argv) > 1 else r"C:\FIKR_v2")
OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "fikr"
OUT.mkdir(parents=True, exist_ok=True)


def write(name, data):
    (OUT / name).write_text(json.dumps(data, indent=1) + "\n", encoding="utf-8")
    print("wrote", OUT / name)


# a. Leaderboard: final-test RMSE and MAPE for all 26 variants (13 models, with and without sentiment),
#    per method and index, from the Summary sheet of ALL_RESULTS.xlsx
summary = pd.read_excel(FIKR / "results" / "ALL_RESULTS.xlsx", sheet_name="Summary")
IDX = {"KSE100": "KSE-100", "KSE30": "KSE-30"}
rows = []
for r in summary.itertuples(index=False):
    sent = r.Model.endswith(" + sentiment")
    rows.append({"index": IDX[r.index], "method": int(r.design[-1]), "model": r.Model.removesuffix(" + sentiment"),
                 "sentiment": sent, "family": r.Family, "rmse": round(float(r.RMSE), 2), "mape": round(float(r.MAPE), 3)})
assert len(rows) == 26 * 3 * 2, len(rows)

# Check 1: the no-sentiment rows match FIKR_RESULTS_SIMPLE.xlsx (which shortens "ARIMA + RF residual" to "ARIMA + RF")
simple = pd.read_excel(FIKR / "results" / "FIKR_RESULTS_SIMPLE.xlsx", header=None)
index, checked = None, 0
for r in simple.itertuples(index=False):
    name = r[0].strip() if isinstance(r[0], str) else r[0]
    if name in ("KSE-100", "KSE-30"):
        index = name
    elif index and isinstance(name, str) and pd.notna(r[1]):
        for m, col in ((1, 1), (2, 5), (3, 9)):
            hit = [x for x in rows if (x["index"], x["method"], x["sentiment"]) == (index, m, False)
                   and x["model"] in (name, name + " residual")]
            assert len(hit) == 1 and abs(hit[0]["rmse"] - r[col]) <= 0.011  # both sides rounded to 2 dp, (index, m, name)
            checked += 1
assert checked == 13 * 3 * 2, checked

# Check 2: the winner per method and index matches docs/FINAL_REPORT.md
WINNERS = {("KSE-100", 1): ("ARIMA + RF residual", True, 1720.19), ("KSE-30", 1): ("ARIMA + RF residual", True, 562.48),
           ("KSE-100", 2): ("ARIMA + XGBoost residual", False, 2673.15), ("KSE-30", 2): ("ARIMA", False, 864.22),
           ("KSE-100", 3): ("LSTM + XGBoost residual", False, 2201.96), ("KSE-30", 3): ("ARIMA + XGBoost residual", True, 704.19)}
for (i, m), want in WINNERS.items():
    best = min((x for x in rows if (x["index"], x["method"]) == (i, m)), key=lambda x: x["rmse"])
    assert (best["model"], best["sentiment"]) == want[:2] and abs(best["rmse"] - want[2]) <= 0.011, (i, m, best)
write("leaderboard.json", rows)
get = lambda i, m, name: next(x["rmse"] for x in rows if (x["index"], x["method"], x["model"], x["sentiment"]) == (i, m, name, False))

# b. Actual vs predicted: Method 3 final test, KSE-100, no sentiment
runs = FIKR / "results" / "runs"
pred = pd.concat(pd.read_csv(runs / f"design3__{f}__pred.csv") for f in ("arima", "rf-xgb", "lstm_xgb"))
pred = pred[(pred.split == "final") & (pred["index"] == "KSE100") & (pred.variant == "no_sent")]
wide = pred.pivot(index="Date", columns="model", values="yhat").sort_index()
actual = pred.drop_duplicates("Date").set_index("Date")["y"].sort_index()
assert len(wide) == len(actual) == 150 and pred.train_max.nunique() == 1
rmse = lambda m: float(((wide[m] - actual) ** 2).mean() ** 0.5)
assert abs(rmse("arima") - 2211.25) < 0.01 and abs(rmse("rf") - 2846.70) < 0.01 and abs(rmse("lstm_xgb") - 2201.96) < 0.01
write("actual-vs-predicted.json", {
    "trainMax": round(float(pred.train_max.iloc[0]), 2),
    "dates": list(actual.index),
    "actual": [round(v, 2) for v in actual],
    "arima": [round(v, 2) for v in wide["arima"]],
    "rf": [round(v, 2) for v in wide["rf"]],
    "lstmXgb": [round(v, 2) for v in wide["lstm_xgb"]],
})

# c. Random Forest RMSE by method, KSE-100
write("rf-by-method.json", [{"method": m, "rmse": get("KSE-100", m, "Random Forest")} for m in (1, 2, 3)])
