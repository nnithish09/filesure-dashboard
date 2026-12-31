# Testing
| Test | Expected | Actual |
|---|---|---|
| 19 records kept | 19 | Pass (npm test) |
| Unit conversion | 18.4, 638 lakh | Pass (npm test) |
| Yearly figures | match brief, FY21 missing | Pass (npm test) |
| Revised FY22 original kept | 402.9 | Pass (npm test) |
| No growth across gap | n/a | Pass (npm test) |
| Anomaly count | 6 | Pass (npm test) |
| Directors and age at 31 Dec 2026 | Joshi, Khan; 10 | Pass (npm test) |
| Each page component renders (charts stubbed) | no error | Pass (server render) |
| npm install and build | succeeds | Not run: no registry access |
| Navigation, search S1081, Loans filter, open record (test harness in Chromium, charts stubbed) | work | Pass |
| Sort button | reverses order | Not run |
| Guided story and working panel (same harness) | selects year, shows source | Pass |
| Charts and tooltips | gap at FY 2020-21 | Not run |
| 375px width, all pages (charts stubbed) | no page sideways scroll | Pass |
| 768px width | no page sideways scroll | Not run |
| Page errors in harness | none | Pass |

## Limitations
Single company and static file. Anomaly thresholds are simple rules. Source documents are not available to verify figures.
