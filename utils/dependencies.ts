// Clinker moves between plants (plant notes). Text only; no cost is reallocated (SPEC §5.2).
export const CLINKER_DEPENDENCY: Record<string, string> = {
  P01: "Ships 1.12 Mt of clinker to P07 Mundra. P07's costs rise if P01's do.",
  P06: "Ships 0.68 Mt of clinker to P08 Paradip and 0.60 Mt to P09 Durgapur. Their costs rise if P06's do.",
  P07: "Grinds 1.12 Mt of clinker from P01. Its costs rise if P01's do.",
  P08: "Grinds 0.68 Mt of clinker from P06. Its costs rise if P06's do.",
  P09: "Grinds 0.60 Mt of clinker from P06. Its costs rise if P06's do.",
}
