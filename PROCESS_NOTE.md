# Process note — TransCarbo v1

**Live:** https://transcarbo.vercel.app · **Code:** https://github.com/Shubham8089/transcarbo

## The problem, shaped
Meera's board, auditor and two investors ask the same thing: *what is our climate exposure today and by 2040?* "Climate risk" is two different products — **physical** (floods, heat, water, cyclones damaging plants) and **transition** (the cash cost of decarbonising). You can't build both well in a v1. I chose **transition risk**, because India's carbon market (CCTS) makes it a real, dated, rupee number *now*, and because physical risk needs hazard data and weighting judgment we would have to fake — which fails the one test that matters here: a number Meera can defend in front of her board.

So v1 is deliberately narrow: **the carbon-credit bill across all 9 plants, today and at 2040 prices, ranked, with a live price lever.** Not a feature tour.

## Research
- **India's GHG Emission Intensity Target Rules, 2025** (Gazette G.S.R. 739(E), 8 Oct 2025). The primary source. I read it directly rather than press coverage: it gave the exact mechanism (buy credits for the gap above target; penalty = 2× the average price), and a Schedule with **real per-plant targets for 186 cement plants**. These are now committed as data and used as peer benchmarks — this is the "real data where it matters" part.
- **BEE Detailed Procedure for Compliance Mechanism** — how intensity is actually computed (what counts: fuel + process + purchased power; what's excluded: biomass, renewables, captured carbon, exported power).
- **NGFS Phase V** for 2040 carbon-price scenarios.

## Assumptions (all labelled in the UI)
| Assumption | Value | Why |
|---|---|---|
| Carbon credit price, today | ₹1,000/t | No CCTS market price exists yet; slider covers the range |
| Price, 2040 | ₹8,000/t | NGFS delayed-transition; exact India figure to verify |
| Nimbus plant targets | own intensity − sub-sector median cut | Nimbus is fictional, so no notified targets exist; upload replaces them |
| Target path after FY2026-27 | −2%/yr | No notified trajectory beyond FY2026-27 |
| Integrated plants = PPC | — | Most Indian cement is PPC; data doesn't say |
| CO2 flat to 2040 | FY2025-26 | No decarbonisation plan supplied |

The product never hides these: every number traces to data, a formula, or a labelled assumption, and **uploading official targets flips "Assumed" to "Official"** — so it stops being a demo and becomes a tool Nimbus can run on its own numbers.

## What I cut, and why it's the right cut for Meera now
- **Physical risk → v2.** Can't be made board-defensible without real hazard data. This is the headline cut.
- **Scope 2 / 3 → v2.** Not in the data; CCTS's grid-power treatment needs the electricity figures Nimbus hasn't supplied yet.
- **Abatement / "what to do" modelling → v2.** v1 sizes the risk; choosing levers is a separate decision tool.
- **A separate "Report" page → removed mid-build** once it duplicated the Plants module. Also dropped: auth, a "worst-case, every tonne charged" headline (see below).

The scope cuts are in the repo (`SPEC.md` §9) so the next person inherits the reasoning, not just the result.

## How I used AI
- **Claude (Claude Code)** — scoping dialogue, reading the 51-page gazette and extracting its cement table to CSV, writing the Nuxt app, the engine, and the test suite, and driving a headless browser to verify every screen.
- **GitHub connector** — the repo, commits, and the full history of how scope evolved.
- **Vercel connector** — created the project, deployed it, and turned off the default login wall so the link opens for anyone.

The judgment stayed mine: AI proposed, I decided — the transition-vs-physical call, the "gross vs net CCTS bill" framing, keeping targets as uploadable rather than guessed.

**Where AI was wrong, and how I caught it.** Early on, AI summed the 9 plants' cement output as **14.35 Mt** and concluded Nimbus was "~40% dirtier than its notified peers." The real total is **18.35 Mt** — it had dropped plants from the sum. I caught it by re-running the figure against the raw CSV before it went into any board-facing claim; corrected, Nimbus sits *mid-to-high* vs peers, not 40% above. Two more conceptual errors were caught the same way, by going back to the gazette: AI first framed the bill as "every tonne charged" (CCTS only charges the gap above target), and first scored the grinding units at **zero** (the gazette has a separate grinding sub-sector — they're small, not zero). The lesson I applied throughout: let AI draft the number, but verify every board-facing figure against the primary source.
