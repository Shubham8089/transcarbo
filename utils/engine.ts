import { ANNUAL_TIGHTENING, BASE_YEAR, RAG_AMBER, RAG_RED, SUBSECTOR_CUT, TARGET_YEAR, type SubSector } from './assumptions'
import type { Plant } from './data'

export type View = 'today' | '2040'
export type Rag = 'red' | 'amber' | 'green'

export interface PlantResult {
  plant: Plant
  subSector: SubSector
  equivalentMt: number
  intensity: number // t CO2 / t cement-equivalent
  target: number
  targetSource: 'Official' | 'Assumed'
  gapKt: number // positive = credits to buy, negative = credits earned
  billCr: number
  penaltyCr: number
  share: number // of company bill
  rag: Rag
}

export const subSectorOf = (p: Plant): SubSector => (p.type === 'Integrated' ? 'PPC' : 'Grinding')

// Cement made + clinker shipped to other plants, converted to cement-equivalent (SPEC §4).
export function equivalentOutput(p: Plant): number {
  if (p.type === 'Grinding unit' || p.clinkerShippedMt === 0) return p.cementMt
  const clinkerFactor = (p.clinkerProducedMt - p.clinkerShippedMt) / p.cementMt
  return p.cementMt + p.clinkerShippedMt / clinkerFactor
}

export const targetFor = (p: Plant, intensity: number, view: View): number => {
  const fy27 = p.officialTarget ?? intensity * (1 - SUBSECTOR_CUT[subSectorOf(p)])
  return view === 'today' ? fy27 : fy27 * (1 - ANNUAL_TIGHTENING) ** (TARGET_YEAR - BASE_YEAR)
}

export function evaluateAll(plants: Plant[], view: View, price: number): PlantResult[] {
  const rows = plants.map((plant) => {
    const equivalentMt = equivalentOutput(plant)
    const intensity = plant.co2Kt / 1000 / equivalentMt
    const target = targetFor(plant, intensity, view)
    const gapKt = (intensity - target) * equivalentMt * 1000
    const billCr = (gapKt * 1000 * price) / 1e7
    return { plant, equivalentMt, intensity, target, gapKt, billCr }
  })
  const total = rows.reduce((s, r) => s + r.billCr, 0)
  return rows.map((r) => {
    const share = total > 0 && r.billCr > 0 ? r.billCr / total : 0
    return {
      ...r,
      subSector: subSectorOf(r.plant),
      targetSource: r.plant.officialTarget === undefined ? 'Assumed' : 'Official',
      penaltyCr: 2 * r.billCr,
      share,
      rag: share >= RAG_RED ? 'red' : share >= RAG_AMBER ? 'amber' : 'green',
    }
  })
}

export const totalBillCr = (results: PlantResult[]) => results.reduce((s, r) => s + r.billCr, 0)
export const totalRevenueCr = (plants: Plant[]) => plants.reduce((s, p) => s + p.revenueCr, 0)
