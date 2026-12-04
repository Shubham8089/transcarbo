# Ticket: Productionise TransCarbo v1 for Nimbus

**For:** Engineer taking over the prototype · **From:** Product · **Est:** ~1 week
**Reference build:** this repo (runs, tested, deployed). Spec: `SPEC.md`. Live: https://transcarbo.vercel.app

## What this is
TransCarbo answers one board question: *what will carbon cost Nimbus today and by 2040?* It computes each plant's CCTS carbon-credit bill = `(intensity − target) × equivalent output × credit price`, ranks the 9 plants, and lets Meera stress-test the price. **Transition risk only; physical risk is v2.** The prototype already implements all of this — engine, 4 screens, upload, map. Your job is to make it run on Nimbus's *real* data, not the sample.

## Done when
- The 9 plants show Nimbus's audited FY2025-26 figures and their **official** CCTS targets (badge reads "Official", not "Assumed").
- The Overview headline and board-facing numbers are signed off by Meera + the auditor.
- CI runs the test suite on every push; prod deploys from `main`.

## Do this
1. **Replace sample data.** Swap `data/nimbus_cement_plants.csv` for the audited figures from Nimbus's sustainability + finance teams. Schema is fixed (see the file header); the upload template (`/upload`) documents every column.
2. **Load official targets.** Enter each plant's notified FY2026-27 GEI target (the gazette Schedule, Table 2) into `official_target_gei_fy2026_27`. This removes the biggest assumption. Until then plants stay "Assumed".
3. **Confirm sub-sector per plant.** The engine assumes integrated plants are PPC. Check each against its gazette row (PPC vs OPC) and set peer group accordingly — it drives the peer benchmark only, not the bill.
4. **Verify the price inputs with Meera.** `utils/assumptions.ts`: today ₹1,000/t, 2040 ₹8,000/t, stress ₹25,000/t. All labelled assumptions; the slider covers the range. Replace with Nimbus's treasury view if they have one.
5. **CI + dependencies.** Add a GitHub Action running `npm ci && npm test && npm run build`. Resolve the `npm audit` items (11, 1 high) that come from ExcelJS's transitive deps — pin or replace; they only run in the browser upload path.

## Engine facts (don't re-derive)
- Equivalent output: integrated = `cement + clinker_shipped / clinker_factor`; grinding = `cement`. Shipped clinker is counted at the plant that makes it (no double-count).
- Negative gap = plant beats target = **earns** credits; nets into the company total.
- Penalty case = 2 × bill (gazette Rule 6). "Today" = FY2026-27, the first full compliance year.
- Acceptance numbers are frozen as tests (`tests/engine.test.ts`, `npm test`): e.g. company bill today ₹30.4 cr, 2040 ₹2,207 cr (22.8% of revenue). If real data changes these, update the fixtures with the finance team's sign-off, not silently.

## Edge cases (handled — keep them)
- Upload with a bad/missing cell → error names row + column, nothing loads.
- `latitude`/`longitude` optional; both-or-neither; missing → map disabled, app still works.
- `clinker_shipped > clinker_produced`, non-numeric, negative → rejected with a message.
- A plant below target shows "Earns ₹X cr" in green, not a negative bill.

## Open questions (decide before go-live; none block the build)
1. **Purchased grid power.** CCTS counts it (CEA grid factor); our data is scope-1 only, so bills are understated — most for grinding units. v2 adds an electricity (MWh) column. Confirm whether v1 ships with this caveat or waits.
2. **Target path to 2040.** Post-FY2026-27 we assume −2%/yr. Replace if Nimbus has a filed decarbonisation trajectory.
3. **CO2 held flat to 2040.** No abatement modelled. Fine for a risk ceiling; flag if Meera wants a "with plan" view (that's v2).
4. **Who owns the data refresh** each compliance year, and where the audited CSV lives.
