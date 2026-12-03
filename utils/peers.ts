import gazetteCsv from '../data/gazette_cement_targets_2025.csv?raw'
import { parseCsv } from './data'

export interface Peer {
  label: string
  baseline: number
  target: number
}

// Nearest real plant in the same sub-sector, from Gazette Table 2 (SPEC §7).
const PEERS: Record<string, { reg: string; label: string }> = {
  P01: { reg: 'CMTOE012RJ', label: 'JK Cement, Nimbahera' },
  P02: { reg: 'CMTOE019MP', label: 'Reliance Cement, Maihar' },
  P03: { reg: 'CMTOE056MH', label: 'UltraTech, Awarpur' },
  P04: { reg: 'CMTOE033TG', label: 'Rain Cement, Nalgonda' },
  P05: { reg: 'CMTOE010TN', label: 'TANCEM, Ariyalur' },
  P06: { reg: 'CMTOE006CG', label: 'Shree Cement, Raipur' },
  P07: { reg: 'CGUOE034GJ', label: 'UltraTech Wanakbori grinding unit' },
  P08: { reg: 'CGUOE045OD', label: 'Kapilas Cement, Cuttack' },
  P09: { reg: 'CGUOE051WB', label: 'Durgapur Cement Works' },
}

const gazette = parseCsv(gazetteCsv).rows
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
const baselines = (sub: string) => gazette.filter((r) => r.sub_sector === sub).map((r) => Number(r.baseline_gei_2023_24))

export const SUBSECTOR_MEDIAN_BASELINE = {
  PPC: median(baselines('Portland Pozzolana Cement')),
  Grinding: median(baselines('Grinding')),
}

export function peerFor(plantId: string): Peer | undefined {
  const peer = PEERS[plantId]
  const row = peer && gazette.find((r) => r.registration_no === peer.reg)
  if (!row) return undefined
  return { label: peer.label, baseline: Number(row.baseline_gei_2023_24), target: Number(row.target_gei_2026_27) }
}
