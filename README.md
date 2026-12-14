# Global AI Adoption in Education Dashboard

A Flask + Plotly interactive dashboard built from the supplied cleaned CSV dataset.

## Included
- 6 KPI cards: countries, regions, student usage, teacher usage, school adoption, average daily usage.
- 9 visual analysis panels: geographic adoption map, daily usage by country, student/teacher comparison, monthly adoption journey, leading AI tools, urban/rural comparison, region-year heatmap, adoption-level breakdown, and gender-gap comparison.
- Filters: country, region, year, top AI tool, and government policy.
- Responsive layout for desktop, tablet, and mobile.

## Requirements
- Python 3.10 or newer
- Internet connection in the browser for Plotly.js CDN

## Run on Windows
1. Extract the ZIP folder.
2. Open the extracted folder in VS Code or PyCharm.
3. Open Terminal in that folder.
4. Create a virtual environment (recommended):
   ```powershell
   py -m venv .venv
   .\.venv\Scripts\activate
   ```
5. Install packages:
   ```powershell
   py -m pip install -r requirements.txt
   ```
6. Start the app:
   ```powershell
   py app.py
   ```
7. Open the local address printed in the terminal, normally `http://127.0.0.1:5000`.

## Notes on interpretation
- Adoption categories are project-defined: Low <25%, Moderate 25% to <50%, High >=50%. They are not official international standards.
- Tool counts are counts of dataset records for each reported top tool, not market share or user counts.
- The 2026 dataset contains January-April observations only; 2026 is therefore incomplete.
- `Not reported` government policy entries indicate missing source values, not proof of no policy.
- The map uses country-name matching in Plotly. If a country is not recognized by the map renderer, it may not appear on the map; the other charts still include the data.

## Project structure
```
Global_AI_Education_Dashboard/
├── app.py
├── Global_AI_in_Education_Cleaned.csv
├── requirements.txt
├── README.md
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── dashboard.js
```
