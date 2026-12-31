# Architecture
    src/filings.json   source data, unmodified
    src/data.js        normalization, calculations, anomaly rules (no React)
    src/App.jsx        loading, error state, hash navigation
    src/pages/         one component per page
    src/components/    shared UI
    tests/             Node tests for data.js

Flow: JSON > `normalize` > `financials` > `anomalies` / `overview` > pages.

- Normalization: ISO dates; rupees / 100,000 and crores x 100 give lakh. Each record keeps its `raw` object.
- Yearly figures: duplicates count once; a revised filing is selected and the original kept; absent years are `null`, never 0.
- Margin = profit / revenue. Growth needs a positive value in the immediately previous year.
- Anomalies: duplicate ID, mixed date formats (within a duplicate), repayment before registration, revision, missing year, revenue below 20% of the previous year. The 20% threshold is a judgement call.
- Hash routing avoids a router dependency and works on static hosting.
