# Ticket: Build TransCarbo for real customers

**Live prototype:** https://transcarbo.vercel.app · **Code:** this repo · **Reference spec:** `SPEC.md`

## What this product does (the outcome)
TransCarbo helps a company estimate its **cost of carbon** under transition risk — the cost of the shift to a low-carbon economy — by comparing each plant's emission **intensity** against the **government's suggested target**, and shows **which plants need the most attention** for a chosen period.

**Why that matters, in one line:** every factory that emits CO2 must cut its emissions to a government target. Miss the target, and the company has to **buy carbon credits, which cost money**. This product answers: *how much will that cost — now, and later?*

## How the number is worked out
```
For each plant:
  output    = cement it makes  (+ clinker it ships to other plants, converted to cement)
  intensity = CO2 emitted ÷ output             → tonnes of CO2 per tonne of cement
  target    = the government target for that plant
  gap       = (intensity − target) × output    → tonnes of CO2 over the limit
  bill      = gap × carbon-credit price         → ₹

If intensity is below target, the plant is under the limit and earns credits (negative bill).
Company bill = sum of all plant bills.
```

**Terms (only the ones this product uses):**
- **Intensity** — how dirty each tonne is (CO2 per tonne of cement). Lower is cleaner.
- **Target** — the government's CO2-per-tonne limit for that specific plant.
- **Gap / credits to buy** — tonnes of CO2 above the target; one credit per tonne.
- **Bill (absolute)** — gap × price, in ₹. Plants are ranked by this, worst-paying first.
- **Output (equivalent)** — puts full plants (kiln + grinder) and grinding-only units on the same footing; clinker is counted once, at the plant that makes it.

## What's already built (the prototype)
- A working UI on a **sample sheet** ([`data/nimbus_cement_plants.csv`](https://github.com/Shubham8089/transcarbo/blob/main/data/nimbus_cement_plants.csv) — this is the exact upload format), with the bill derived from the formula above and covered by tests (`npm test`).
- **Assumptions**, each labelled on screen: carbon price (today ~₹1,000/t, 2040 ~₹8,000/t, stress ~₹25,000/t), and a per-plant target (the plant's own intensity cut by the sector's notified median until its official target is supplied).
- **Overview** (total plants, bill this year, bill by 2040, split by type), **Plants** (ranked list + India map + per-plant detail, with a price slider), **Methodology**.

## What to build next
1. **Upload** — let a customer upload their own plants in the sheet format above and see their results. Ship the sample sheet as a downloadable template; validate every row and report errors clearly.
2. **Auth** — accounts so each customer sees only their own data.
3. **Flexible period + price** — let the user pick the financial year and set that year's carbon price, and recompute.
4. **Better map** — replace the baked SVG outline with a proper basemap (Google Maps or a free API such as MapLibre/OpenStreetMap).
5. **Firmer methodology** — load each plant's official notified target (flips "Assumed" → "Official"), add purchased grid power (CCTS counts it; the prototype doesn't yet), and cite sources.

## How it works (flow)
```mermaid
flowchart LR
  A["Upload plant data<br/>(Excel, given format)"] --> B["Per plant:<br/>intensity = CO2 ÷ output"]
  B --> C{"intensity ><br/>govt target?"}
  C -->|Yes| D["gap × carbon price<br/>= bill to pay"]
  C -->|No| E["under target<br/>= earns credits"]
  D --> F["Rank plants by bill<br/>+ show on map"]
  E --> F
  F --> G["Overview: total bill now & 2040,<br/>which plants need attention"]
```

## Input validation (build this — error out, don't guess)
The prototype has no upload; you're adding it. Column definitions (mandatory vs optional) are in `SPEC.md` §3.1.
- **Reject the whole file** if a mandatory column is missing, or any mandatory cell is blank, non-numeric where a number is expected, or out of range — and show which column + row failed. No partial loads, no silent defaults.
- `plant_type` must be exactly `Integrated` or `Grinding unit`; `clinker shipped` ≤ `clinker produced`; numbers ≥ 0.
- Coordinates are optional but **both or neither**; without them, hide the map.
- Keep the existing behaviour for a plant under its target: show "Earns ₹X cr", not a negative number.

## Open questions (decide with the customer; none block the build)
- Purchased grid power: ship with the caveat, or wait until plants supply electricity data?
- Target path after the notified years: what trajectory to assume to 2040?
- Where does the audited data live, and who refreshes it each compliance year?
