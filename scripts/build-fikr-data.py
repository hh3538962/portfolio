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

# d. "Can you beat ARIMA?" demo: every model's forecast on KSE-100, no sentiment, for Method 3 (final test) and Method 2.
#    RMSE and MAPE recomputed from the predictions must match the spreadsheet (leaderboard rows).
#    Each model carries its Diebold-Mariano result against plain ARIMA when the spreadsheet has that pair, else null.
NAMES = {"arima": "ARIMA", "rf": "Random Forest", "xgb": "XGBoost", "lstm": "LSTM", "gru": "GRU",
         "vmd_lstm": "VMD-LSTM", "cnn_lstm": "CNN-LSTM", "att_lstm": "Attention-LSTM",
         "arima_rf": "ARIMA + RF residual", "arima_xgb": "ARIMA + XGBoost residual", "arima_lstm": "ARIMA + LSTM residual",
         "arima_gru": "ARIMA + GRU residual", "lstm_xgb": "LSTM + XGBoost residual"}
dm = pd.read_excel(FIKR / "results" / "ALL_RESULTS.xlsx", sheet_name="Diebold-Mariano")
dm = dm[dm["index"] == "KSE100"]


def dm_vs_arima(design, name):
    hit = dm[(dm.design == design) & (((dm.model_1 == name) & (dm.model_2 == "ARIMA")) | ((dm.model_1 == "ARIMA") & (dm.model_2 == name)))]
    assert len(hit) <= 1
    if hit.empty:
        return None
    r = hit.iloc[0]
    sig = bool(r.p_value < 0.05)
    assert sig == ("p < 0.05" in r.result)  # the sheet's own verdict agrees with p
    return {"p": round(float(r.p_value), 4), "significant": sig}


def demo(method, split, above_want):
    p = pd.concat(pd.read_csv(f) for f in sorted(runs.glob(f"design{method}__*__pred.csv")))
    p = p[(p.split == split) & (p["index"] == "KSE100") & (p.variant == "no_sent")]
    w = p.pivot(index="Date", columns="model", values="yhat").sort_index()
    y = p.drop_duplicates("Date").set_index("Date")["y"].sort_index()
    assert sorted(w.columns) == sorted(NAMES) and len(w) == len(y) and w.notna().all().all() and p.train_max.nunique() == 1
    tmax = float(p.train_max.iloc[0])
    above = round(float((y > tmax).mean() * 100), 1)
    assert above == above_want, (method, above)  # docs/FINAL_REPORT.md "Price ceiling"
    models = []
    for key, name in NAMES.items():
        row = next(x for x in rows if (x["index"], x["method"], x["model"], x["sentiment"]) == ("KSE-100", method, name, False))
        err = w[key] - y
        r, m = float((err ** 2).mean() ** 0.5), float((err.abs() / y).mean() * 100)
        assert abs(r - row["rmse"]) <= 0.011 and abs(m - row["mape"]) <= 0.0006, (method, name, r, row["rmse"], m, row["mape"])
        models.append({"model": name, "rmse": row["rmse"], "mape": row["mape"],
                       "dm": None if key == "arima" else dm_vs_arima(f"design{method}", name),
                       "yhat": [round(v, 2) for v in w[key]]})
    return {"trainMax": round(tmax, 2), "abovePct": above, "dates": list(y.index), "actual": [round(v, 2) for v in y], "models": models}


m3, m2 = demo(3, "final", 0.0), demo(2, "test", 95.0)
assert m3["dates"] == list(actual.index)
# Known pairs from docs/FINAL_REPORT.md: each best hybrid vs ARIMA is not significant
assert m3["models"][-1]["dm"] == {"p": 0.8957, "significant": False}
assert next(x for x in m2["models"] if x["model"] == "ARIMA + XGBoost residual")["dm"]["p"] == 0.8062
write("beat-arima.json", {"3": m3, "2": m2})
for k, d in (("3", m3), ("2", m2)):
    ar = d["models"][0]["rmse"]
    print(f"Method {k}: below ARIMA ->", [(x["model"], x["dm"]) for x in d["models"] if x["rmse"] < ar])
