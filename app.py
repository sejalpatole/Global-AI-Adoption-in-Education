from flask import Flask, render_template, request, jsonify
import pandas as pd
from pathlib import Path
import os

app = Flask(__name__)
DATA_PATH = Path(__file__).parent / "Global_AI_in_Education_Cleaned.csv"

def load_data():
    data = pd.read_csv(DATA_PATH)
    data["year"] = pd.to_numeric(data["year"], errors="coerce")
    data["month"] = pd.to_numeric(data["month"], errors="coerce")
    return data

DF = load_data()

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/dashboard")
def dashboard_data():
    data = DF.copy()
    country = request.args.get("country", "All")
    region = request.args.get("region", "All")
    year = request.args.get("year", "All")
    tool = request.args.get("tool", "All")
    policy = request.args.get("policy", "All")

    for col, val in [("country", country), ("region", region),
                     ("top_ai_tool", tool), ("government_ai_policy", policy)]:
        if val != "All":
            data = data[data[col].astype(str) == val]
    if year != "All":
        data = data[data["year"] == int(year)]

    def mean(col):
        return round(float(data[col].mean()), 2) if not data.empty else 0

    adoption = pd.cut(
        data["schools_ai_adoption_pct"],
        bins=[-float("inf"), 25, 50, float("inf")],
        labels=["Low Adoption", "Moderate Adoption", "High Adoption"],
        right=False
    )
    adoption_counts = adoption.value_counts().reindex(
        ["Low Adoption", "Moderate Adoption", "High Adoption"], fill_value=0
    )

    country_usage = data.groupby("country", as_index=False).agg(
        daily=("avg_daily_ai_usage_min", "mean"),
        student=("student_ai_usage_pct", "mean"),
        teacher=("teacher_ai_usage_pct", "mean"),
        school=("schools_ai_adoption_pct", "mean"),
        urban=("urban_ai_usage_pct", "mean"),
        rural=("rural_ai_usage_pct", "mean"),
        gender_gap=("gender_gap_ai_usage_pct", "mean")
    ).round(2).sort_values("daily", ascending=False)

    timeline = data.groupby(["year", "month"], as_index=False).agg(
        student=("student_ai_usage_pct", "mean"),
        teacher=("teacher_ai_usage_pct", "mean"),
        school=("schools_ai_adoption_pct", "mean")
    ).sort_values(["year", "month"])
    timeline["date"] = timeline["year"].astype(int).astype(str) + "-" + timeline["month"].astype(int).astype(str).str.zfill(2)

    tools = data["top_ai_tool"].value_counts().rename_axis("tool").reset_index(name="records")
    region_year = data.pivot_table(index="region", columns="year",
                                   values="schools_ai_adoption_pct", aggfunc="mean")
    region_year = region_year.round(2).fillna(0)

    map_data = data.groupby("country", as_index=False)["schools_ai_adoption_pct"].mean()
    map_data["schools_ai_adoption_pct"] = map_data["schools_ai_adoption_pct"].round(2)

    return jsonify({
        "kpis": {
            "countries": int(data["country"].nunique()),
            "regions": int(data["region"].nunique()),
            "student": mean("student_ai_usage_pct"),
            "teacher": mean("teacher_ai_usage_pct"),
            "school": mean("schools_ai_adoption_pct"),
            "daily": mean("avg_daily_ai_usage_min"),
            "records": int(len(data))
        },
        "filters": {
            "countries": sorted(DF["country"].dropna().unique().tolist()),
            "regions": sorted(DF["region"].dropna().unique().tolist()),
            "years": sorted(DF["year"].dropna().astype(int).unique().tolist()),
            "tools": sorted(DF["top_ai_tool"].dropna().unique().tolist()),
            "policies": sorted(DF["government_ai_policy"].dropna().unique().tolist())
        },
        "charts": {
            "map": map_data.to_dict("records"),
            "daily": country_usage[["country", "daily"]].to_dict("records"),
            "student_teacher": country_usage[["country", "student", "teacher"]].to_dict("records"),
            "timeline": timeline.to_dict("records"),
            "tools": tools.to_dict("records"),
            "urban_rural": country_usage[["country", "urban", "rural"]].to_dict("records"),
            "region_year": {
                "regions": region_year.index.tolist(),
                "years": [str(int(x)) for x in region_year.columns.tolist()],
                "values": region_year.values.tolist()
            },
            "adoption": [{"level": str(k), "records": int(v)} for k, v in adoption_counts.items()],
            "gender_gap": country_usage[["country", "gender_gap"]].to_dict("records")
        }
    })

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=False
    )
