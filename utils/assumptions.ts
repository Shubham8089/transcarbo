// Every constant the engine uses, with the label shown in the UI (SPEC §4).

export const PRICE_TODAY = 1000 // ₹ per tonne CO2
export const PRICE_2040 = 8000
export const PRICE_STRESS = 25000
export const SLIDER_MAX = 30000
export const SLIDER_STEP = 500

export const BASE_YEAR = 2027 // FY2026-27, first full compliance year
export const TARGET_YEAR = 2040
export const ANNUAL_TIGHTENING = 0.02

export type SubSector = 'PPC' | 'Grinding'

// Median cut from 2023-24 baseline to the 2026-27 target, Gazette Table 2.
export const SUBSECTOR_CUT: Record<SubSector, number> = { PPC: 0.0277, Grinding: 0.038 }

export const RAG_RED = 0.15
export const RAG_AMBER = 0.05

export const ASSUMPTION_ROWS = [
  { name: 'Carbon credit price today', value: `₹${PRICE_TODAY.toLocaleString('en-IN')} / t`, basis: 'Indicative early CCTS credit price (~₹1,000/t). India\'s market is not trading yet; BEE sets the average price each cycle. (Earlier assumed EU ETS levels; corrected after reading the Indian gazette and BEE procedure.)', label: 'Assumed' },
  { name: 'Carbon credit price 2040', value: `₹${PRICE_2040.toLocaleString('en-IN')} / t (~$95)`, basis: 'NGFS Phase V, delayed-transition range; exact India figure not yet verified', label: 'Assumed — to verify' },
  { name: 'Stress price', value: `₹${PRICE_STRESS.toLocaleString('en-IN')} / t (~$300)`, basis: 'NGFS Phase V: about $300/t by 2035 needed for net zero', label: 'Stress case' },
  { name: 'Target cut to FY2026-27', value: `Integrated ${SUBSECTOR_CUT.PPC * 100}%, Grinding ${SUBSECTOR_CUT.Grinding * 100}%`, basis: 'Median cut of notified peers in the same sub-sector, Gazette Table 2', label: 'Derived from Gazette' },
  { name: 'Target tightening after FY2026-27', value: `${ANNUAL_TIGHTENING * 100}% per year`, basis: 'No notified path beyond FY2026-27', label: 'Assumed' },
  { name: 'Sub-sector of integrated plants', value: 'Portland Pozzolana Cement (PPC)', basis: 'Most Indian cement is PPC; the plant data does not say', label: 'Assumed' },
  { name: 'Baseline year', value: 'FY2025-26 data used as baseline', basis: 'Gazette baseline is FY2023-24; not in the plant data', label: 'Assumed' },
  { name: 'CO2 and output to 2040', value: 'Held flat at FY2025-26', basis: 'No decarbonisation plan in the data', label: 'Assumed' },
  { name: 'Emissions basis', value: 'Plant scope 1 CO2 (fuel + process)', basis: 'Gazette is the legal source; its notified values include process CO2', label: 'Gazette' },
  { name: 'Purchased grid power', value: 'Not included', basis: 'CCTS counts it (CEA grid factor); not in the plant data. Bills are understated, most for grinding units', label: 'Known gap' },
] as const
