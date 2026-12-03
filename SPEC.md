# TransCarbo v1 — Build Spec

Build exactly what is here. Anything not listed is out of scope. If something is unclear, stop and ask — do not guess.

## 1. Problem and outcome

Nimbus Cement's board, auditor and investors ask: *"What will carbon cost us, today and by 2040?"*
India's Carbon Credit Trading Scheme (CCTS) answers part of that today: under the **GHG Emission Intensity Target Rules, 2025** (Gazette G.S.R. 739(E), 8 Oct 2025) every listed cement plant has a CO2-per-tonne target, and must buy carbon credits for any shortfall.

**v1 answers, for all 9 plants:** how much Nimbus will pay for carbon credits now and in 2040, which plants drive it, why, and how Nimbus compares to real Indian plants.

| User | Role | Outcome |
|---|---|---|
| Meera Iyer, Head of Sustainability | Prepares and presents | One defensible number, explainable live |
| CFO | Owns the cash | ₹ cr and % of revenue to budget |
| Board / investors | Read only | Size, concentration, priority plants |
| Auditor | Verifies | Every number traceable to data, formula or labelled assumption |

**Scope:** transition risk only. Physical risk (floods, heat, water, cyclones) is v2 and is stated once on Overview and on Methodology. No "coming soon" UI anywhere.

## 2. Rules the engine implements (from the Gazette)

- **Intensity** = plant CO2 (t) ÷ plant equivalent output (t).
- **Credits to buy** = (achieved intensity − target) × equivalent output. *(Rule 5(3))*
- **Credits earned** if achieved < target: (target − achieved) × output. *(Rule 5(2))*
- **Penalty** if credits are not bought = **2 × average credit price** of that cycle. *(Rule 6)*
- Each plant is compared only within its own **sub-sector** (Integrated plants → Portland Pozzolana Cement; grinding units → Grinding).

## 3. Data

| File | Source | Use |
|---|---|---|
| `data/nimbus_cement_plants.csv` | Assignment (real for this exercise) | All plant inputs |
| `data/gazette_cement_targets_2025.csv` | Gazette Table 2, 186 cement plants, extracted | Peer benchmarks, sub-sector medians |
| `docs/gazette_ghg_intensity_rules_2025.md` | Gazette rules text + full cement schedule | Reference for rules and citations |
| `docs/bee_ccts_compliance_procedure.md` | BEE Detailed Procedure for Compliance Mechanism | What emissions count, how intensity is calculated |

The two CSVs load at build time. Uploaded data replaces the Nimbus CSV in the browser only (§5.5).

## 4. Engine (one pure module, `utils/engine.ts`)

Per plant:

```
if plant_type == "Integrated":
    clinker_factor   = (clinker_produced - clinker_shipped) / cement_output
    equivalent_output = cement_output + clinker_shipped / clinker_factor      # Mt
else:  # "Grinding unit"
    equivalent_output = cement_output                                          # Mt

intensity  = (scope1_co2_kt / 1000) / equivalent_output                        # t CO2 / t
target_fy27 = official_target if uploaded else intensity * (1 - SUBSECTOR_CUT[sub_sector])
target_2040 = target_fy27 * (1 - ANNUAL_TIGHTENING) ** (2040 - 2027)

gap_kt(target) = (intensity - target) * equivalent_output * 1000               # +ve = must buy, -ve = earns
bill_cr(target, price) = gap_kt * 1000 * price / 1e7                           # ₹ crore
penalty_cr = 2 * bill_cr
```

- **Today** view = `target_fy27` with today's price. **2040** view = `target_2040` with the 2040 price. CO2 and output held at FY26.
- Shipped clinker is counted at the plant that makes it (no double counting); grinding units count only their own CO2.
- Company totals = sum of plants. `% of revenue` = bill ÷ total revenue (₹9,658 cr).
- A negative gap means the plant **earns** credits: show it as "Earns ₹X cr" in green, net it into the company total, and give it RAG green with no share-of-bill %.
- "Today" is labelled **"FY2026-27 (first full compliance year)"**: the Gazette's FY2025-26 targets cover only Sep 2025–Mar 2026 (Gazette Note 2).

### Constants (`utils/assumptions.ts`, each with label + source shown in UI)

| Constant | Value | Basis | Label |
|---|---|---|---|
| `PRICE_TODAY` | ₹1,000 / t | No CCTS trading price yet | Assumed carbon credit price |
| `PRICE_2040` | ₹8,000 / t (~$95) | NGFS Phase V, delayed transition range | Assumed — to verify in NGFS Scenario Explorer |
| `PRICE_STRESS` | ₹25,000 / t (~$300) | NGFS Phase V: ~$300 by 2035 for net zero | Stress case |
| `SUBSECTOR_CUT` | PPC 2.77%, Grinding 3.80% | Median cut, 2023-24 → 2026-27, Gazette Table 2 | Derived from Gazette |
| `ANNUAL_TIGHTENING` | 2% / year after FY27 | No notified path beyond FY27 | Assumed |
| Sub-sector of P01–P06 | PPC | Most Indian cement is PPC; CSV does not say | Assumed |
| FY26 used as baseline | — | Gazette baseline is FY24; not in our data | Assumed |
| Emissions basis | CSV scope 1 (fuel + process) | The Gazette is the legal source; its notified values (clinker-only plants ~0.8 t/t) include process CO2. Where BEE's procedure differs, the Gazette wins. | Gazette |
| Purchased grid power | Not included | BEE counts it (CEA grid factor); not in our data. Understates bills, most for grinding units | Known gap — flag on Methodology |

Price slider: ₹0–30,000, step 500. Presets (chips): **Today ₹1,000 · 2040 ₹8,000 · Stress ₹25,000**. Today and 2040 each keep their own price; the slider edits the price of the view on screen. Defaults: Today = ₹1,000, 2040 = ₹8,000.

## 5. Screens (Nuxt 3, five routes, shared shell)

Look: Pactbase style — white background, light-grey left sidebar, cards with 1px borders, Inter, red/amber/green dots. Desktop first; must not break at 1280px or on a tablet.

**Shell:** left sidebar (TransCarbo logo, Overview, Plants, Report, Methodology, Upload data). Top bar: breadcrumb, data source chip ("Nimbus sample data" or "Uploaded: file.xlsx").

### 5.1 Overview `/` (dashboard)
Highlights only, no controls, no plant list. Numbers use the current assumed prices (Today ₹1,000, 2040 ₹8,000).
1. One line: transition risk, physical climate risk is planned next. Title: "Nimbus Cement: what carbon will cost".
2. **Three KPI cards:** total plants (with integrated / grinding counts and number of states); expected bill this year (FY2026-27) with % of revenue; expected bill by 2040 with % of revenue.
3. **Plant split by category,** two stacked bars: *by type* (integrated plants, grinding units: plant count and share of the 2040 bill) and *by exposure* (High / Medium / Low = red / amber / green, the plants in each, and their share of the 2040 bill).
4. Links to Report (adjust prices, see where the bill comes from) and Plants.
5. **Footer** on every page: prices and post-FY2026-27 targets are assumptions; targets assumed unless uploaded; purchased grid power not included; link to Methodology.

### 5.2 Plants `/plants`
- Left/right split. **Left:** table with columns plant (RAG dot, type underneath), intensity → target (an "Official" badge only on plants with an uploaded target), bill ₹ cr, % of plant revenue. Negative bill shows "Earns ₹X cr" in green. **Right:** the plant detail panel for the selected row (worst plant by default), sticky.
- Toggle **Absolute (₹) ↔ Intensity**: re-sorts by bill or by intensity.
- Same scenario cards and slider (shared state).
- A **Full screen** button (browser Fullscreen API, hidden where unsupported) shows just this module: scenario controls, table and detail. Exit full screen returns to the page.
- The **plant detail panel**, shared with Report:
  - three number cards: expected bill (with penalty case), credits to buy (gap in kt), share of Nimbus bill (with share of Nimbus CO2);
  - an intensity scale: Nimbus intensity, target, and the nearest real peer (§7) on one zoomed axis, with the gap to target shaded;
  - bullets: intensity vs the sub-sector median; the plant's note from the data; clinker dependency for P01/P06/P07/P08/P09 (text only, no cost reallocation); levers the rules reward, from BEE §3.4(3): biomass and waste-derived fuels, renewable power, carbon capture and exported power are not counted.

### 5.3 Report `/report`
The printable board report: everything that used to be on Overview.
1. **Headline sentence** (auto-written from the numbers, updates with price): "Carbon credits cost Nimbus ₹X cr today (a% of revenue) and ₹Y cr by 2040 at ₹P per tonne, b% of revenue. N of 9 plants drive c% of the 2040 bill." Above it, one line: transition risk, physical climate risk is planned next. A "Print / save as PDF" button sits beside it.
2. **Four KPI cards:** today's bill, 2040 bill (with "N× today"), 2040 as % of revenue, Nimbus integrated intensity vs the Gazette PPC median.
3. **Scenario cards** (Today ₹1,000 · 2040 ₹8,000 · Stress ₹25,000; each sets view and price) and a price slider for the view on screen.
4. **Left/right split** (stacks on small screens). **Left:** "Where the bill comes from" with a **List | Map** toggle. *List* = the 9 plants ranked worst first as bars, coloured red/amber/green, with ₹ and share of the bill. *Map* = India outline with the 9 plants as dots (area = bill, colour = RAG, plant id label, selected plant named and ringed). Clicking a bar or a dot selects the plant. The worst plant is selected by default. The Map button is disabled if the data has no coordinates. **Right:** the plant detail panel (§5.2), sticky.
5. **Peer table:** Nimbus integrated intensity (sum of P01–P06 CO2 ÷ sum of their equivalent output = 0.604) vs Gazette PPC median baseline (0.580); Nimbus grinding (0.020) vs Gazette Grinding median (0.023).
6. **Footer** on every page: prices and post-FY2026-27 targets are assumptions; targets assumed unless uploaded; purchased grid power not included; link to Methodology.

Jargon terms (intensity, target, credits to buy, expected bill, penalty case) carry plain-English hover hints. Print layout hides navigation and controls and shows the scenario as one line.


### 5.4 Methodology `/methodology`
Formula (§4), the Gazette rules (§2) with citation, every constant with value + source + label, data sources, the v2 list (§9), and "Assumed vs Official" explained.

### 5.5 Upload `/upload`
- **Download template** (`.xlsx`): Nimbus CSV columns + optional `official_target_gei_fy2026_27`, prefilled with the 9 plants.
- **Upload** `.xlsx` or `.csv`. Parsed in the browser (ExcelJS for .xlsx, PapaParse for .csv). **Nothing is sent to a server** — say so on the page.
- Optional `latitude` and `longitude` columns place the plant on the map; both or neither, numeric. Validate: required columns present, numbers numeric and ≥ 0, `plant_type` ∈ {Integrated, Grinding unit}, clinker_shipped ≤ clinker_produced. Errors list row + column + reason; nothing loads on error.
- On success: all screens use the uploaded data; plants with a target show "Official". "Reset to sample data" button. Keep in memory only (no localStorage).

**RAG rule:** plant's share of the company bill — red ≥15%, amber 5–15%, green <5%.

## 6. Stack

- Nuxt 3 + TypeScript + Tailwind, `nuxt generate` (static), deployed on Vercel, no login, no backend.
- Map: one SVG path of the India outline baked into `utils/indiaMap.ts` (DataMeet "India boundaries", CC BY 4.0, simplified to ~22 KB) plus a simple projection of latitude/longitude. No map library, tiles or API key. Orientation only; attribution on Methodology.
- Upload and template: `exceljs`; CSV: `papaparse`. (The npm `xlsx` package is outdated with known advisories; SheetJS's own CDN is not reachable here.) Tests: Vitest for `engine.ts` only.
- Deploy: Vercel's GitHub integration on `main` (repo owner connects it once in the Vercel dashboard); no tokens in the repo.
- No other libraries without asking.

## 7. Peers (curated, same sub-sector, from the Gazette)

| Nimbus | Peer (registration no.) | Peer baseline FY24 |
|---|---|---|
| P01 Chittorgarh | JK Cement, Nimbahera (CMTOE012RJ) | 0.4896 |
| P02 Satna | Reliance Cement, Maihar (CMTOE019MP) | 0.5923 |
| P03 Chandrapur | UltraTech Awarpur (CMTOE056MH) | 0.5808 |
| P04 Nalgonda | Rain Cement, Nalgonda (CMTOE033TG) | 0.5909 |
| P05 Ariyalur | TANCEM, Ariyalur (CMTOE010TN) | 0.4797 |
| P06 Baloda Bazar | Shree Cement, Raipur (CMTOE006CG) | 0.4694 |
| P07 Mundra | UltraTech Wanakbori GU (CGUOE034GJ) | 0.0282 |
| P08 Paradip | Kapilas Cement, Cuttack (CGUOE045OD) | 0.0368 |
| P09 Durgapur | Durgapur Cement Works (CGUOE051WB) | 0.0358 |

## 8. Acceptance tests (Vitest, tolerance ±0.5%)

| Check | Expected |
|---|---|
| P01 equivalent output | 4.900 Mt |
| P06 equivalent output | 4.437 Mt |
| P01 intensity | 0.6378 |
| P07 intensity | 0.0200 |
| P01 target FY27 / 2040 | 0.6201 / 0.4769 |
| P01 bill today (₹1,000) | ₹8.66 cr |
| P01 bill 2040 (₹8,000) | ₹630.7 cr |
| Company bill today | ₹30.4 cr |
| Company bill 2040 | ₹2,206.8 cr (22.8% of revenue) |
| Company bill 2040 stress (₹25,000) | ₹6,896 cr |
| Penalty = 2 × bill | always |
| Ranking 2040, worst first | P01, P06, P02, P03, P04, P05, P07, P09, P08 |
| RAG | Red: P01, P06, P02 · Amber: P03, P04, P05 · Green: P07–P09 |
| Uploaded official target for P01 = 0.60 | P01 bill today = (0.6378−0.60)×4.90×1000 kt × ₹1,000 ≈ ₹18.5 cr, tag "Official" |
| Upload with text in `scope1_co2_fy2025_26_kt` | Error names row + column; data unchanged |

Manual checks: opens on Vercel without login; every ₹ updates when the price moves (Report, Plants); every assumption on screen has a label; physical-risk line visible on Overview.

## 9. Out of scope (v2 and why)

| Item | Why not v1 |
|---|---|
| Physical risk | Needs real hazard data and weighting we won't fake |
| Purchased grid power (counted by CCTS) and scope 3 | Not in the data; v2 adds an electricity (MWh) upload column × CEA grid factor |
| Abatement / what-if decarbonisation | Answers "what to do", a separate product step |
| Editing targets in the table | Upload covers it; one path is simpler |
| Auth, multi-user, saving, PDF export, present mode | Not needed to answer the board's question |
| Reallocating P01/P06 cost to grinding units | Accounting judgment; text note only |

## 10. Decision log (corrections made during scoping)

- Dropped "every tonne charged" worst case — CCTS charges only the gap above target (Rules 4–5).
- Grinding units are covered by the Rules (sub-sector "Grinding"), not zero.
- Company output is 18.35 Mt, not 14.35 Mt (AI summing error, caught on re-check); Nimbus intensity ≈ 0.60, mid-to-high vs PPC peers, not "40% above".
- Default target cut was first eyeballed at 2%; replaced with the Gazette sub-sector medians (2.77% PPC, 3.80% Grinding).
- BEE procedure confirms purchased grid power is counted; our scope-1-only data understates bills (flagged, v2 fix).
- Source hierarchy: Gazette (law) > BEE procedure (method) > other sources.
- Upload library switched from SheetJS to ExcelJS + PapaParse (outdated npm package, CDN unreachable).
- Map replaced by ranked plant tabs and the drawer by an inline panel (simpler; same information). `d3-geo` dropped; map can return in v2.
- Overview redesigned for presenting: headline sentence, KPI cards, scenario cards and a ranked bar chart replace the plain tabs and table. Charts are plain CSS, no chart library.
- Map reinstated (it was in the original v1 list) as a List | Map toggle on the left of a left/right split. No map library: the outline is one baked SVG path.
- Overview split in two: Overview is now a short dashboard; the previous Overview (headline, KPIs, scenarios, list/map, detail, peers, print) became Report. Plants gained a Full screen option.
