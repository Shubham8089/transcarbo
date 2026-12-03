import { describe, expect, it } from 'vitest'
import plantsCsv from '../data/gazette_cement_targets_2025.csv?raw'
import samplePlantsCsv from '../data/nimbus_cement_plants.csv?raw'
import { PRICE_2040, PRICE_STRESS, PRICE_TODAY, SUBSECTOR_CUT } from '../utils/assumptions'
import { parseCsv, validatePlants } from '../utils/data'
import { equivalentOutput, evaluateAll, totalBillCr, totalRevenueCr } from '../utils/engine'
import { MAP_HEIGHT, MAP_WIDTH, project } from '../utils/indiaMap'
import { SUBSECTOR_MEDIAN_BASELINE } from '../utils/peers'

const { plants, errors } = validatePlants(parseCsv(samplePlantsCsv).rows)
const near = (actual: number, expected: number) => expect(Math.abs(actual - expected) / Math.abs(expected)).toBeLessThan(0.005)
const byId = (results: ReturnType<typeof evaluateAll>, id: string) => results.find((r) => r.plant.id === id)!
const today = evaluateAll(plants, 'today', PRICE_TODAY)
const y2040 = evaluateAll(plants, '2040', PRICE_2040)

describe('sample data', () => {
  it('loads all 9 plants with no errors', () => {
    expect(errors).toEqual([])
    expect(plants).toHaveLength(9)
  })
})

describe('engine (SPEC §8)', () => {
  it('equivalent output', () => {
    near(equivalentOutput(plants.find((p) => p.id === 'P01')!), 4.9)
    near(equivalentOutput(plants.find((p) => p.id === 'P06')!), 4.437)
  })
  it('intensity', () => {
    near(byId(today, 'P01').intensity, 0.6378)
    near(byId(today, 'P07').intensity, 0.02)
  })
  it('P01 targets', () => {
    near(byId(today, 'P01').target, 0.6201)
    near(byId(y2040, 'P01').target, 0.4769)
  })
  it('P01 bills', () => {
    near(byId(today, 'P01').billCr, 8.66)
    near(byId(y2040, 'P01').billCr, 630.7)
  })
  it('company bills', () => {
    near(totalBillCr(today), 30.4)
    near(totalBillCr(y2040), 2206.8)
    near((totalBillCr(y2040) / totalRevenueCr(plants)) * 100, 22.8)
    near(totalBillCr(evaluateAll(plants, '2040', PRICE_STRESS)), 6896)
  })
  it('penalty is always 2 x bill', () => {
    for (const r of [...today, ...y2040]) expect(r.penaltyCr).toBeCloseTo(2 * r.billCr, 9)
  })
  it('ranks 2040 worst first', () => {
    const order = [...y2040].sort((a, b) => b.billCr - a.billCr).map((r) => r.plant.id)
    expect(order).toEqual(['P01', 'P06', 'P02', 'P03', 'P04', 'P05', 'P07', 'P09', 'P08'])
  })
  it('RAG', () => {
    const rag = (ids: string[]) => ids.map((id) => byId(y2040, id).rag)
    expect(rag(['P01', 'P06', 'P02'])).toEqual(['red', 'red', 'red'])
    expect(rag(['P03', 'P04', 'P05'])).toEqual(['amber', 'amber', 'amber'])
    expect(rag(['P07', 'P08', 'P09'])).toEqual(['green', 'green', 'green'])
  })
  it('uploaded official target replaces the assumed one', () => {
    const edited = plants.map((p) => (p.id === 'P01' ? { ...p, officialTarget: 0.6 } : p))
    const p01 = byId(evaluateAll(edited, 'today', PRICE_TODAY), 'P01')
    near(p01.billCr, 18.5)
    expect(p01.targetSource).toBe('Official')
  })
  it('a plant below its target earns credits (negative bill)', () => {
    const edited = plants.map((p) => (p.id === 'P01' ? { ...p, officialTarget: 0.7 } : p))
    expect(byId(evaluateAll(edited, 'today', PRICE_TODAY), 'P01').billCr).toBeLessThan(0)
  })
})

describe('upload validation (SPEC §8)', () => {
  it('text in scope1_co2 names the row and column and loads nothing', () => {
    const rows = parseCsv(samplePlantsCsv).rows
    rows[2].scope1_co2_fy2025_26_kt = 'abc'
    const result = validatePlants(rows)
    expect(result.plants).toEqual([])
    expect(result.errors).toEqual([{ row: 4, column: 'scope1_co2_fy2025_26_kt', message: 'Must be a number' }])
  })
  it('missing required column is reported', () => {
    const rows = parseCsv(samplePlantsCsv).rows.map(({ town, ...rest }) => rest)
    expect(validatePlants(rows).errors[0]).toMatchObject({ column: 'town' })
  })
  it('rejects clinker shipped above clinker produced', () => {
    const rows = parseCsv(samplePlantsCsv).rows
    rows[0].clinker_shipped_fy2025_26_mt = '9'
    expect(validatePlants(rows).errors[0]).toMatchObject({ row: 2, column: 'clinker_shipped_fy2025_26_mt' })
  })
})

describe('Gazette-derived constants', () => {
  const gazette = parseCsv(plantsCsv).rows
  const medianCut = (sub: string) => {
    const cuts = gazette.filter((r) => r.sub_sector === sub).map((r) => 1 - Number(r.target_gei_2026_27) / Number(r.baseline_gei_2023_24)).sort((a, b) => a - b)
    return cuts[Math.floor(cuts.length / 2)]
  }
  it('sub-sector cuts match the Gazette medians', () => {
    expect(medianCut('Portland Pozzolana Cement')).toBeCloseTo(SUBSECTOR_CUT.PPC, 3)
    expect(medianCut('Grinding')).toBeCloseTo(SUBSECTOR_CUT.Grinding, 3)
  })
  it('peer medians', () => {
    expect(SUBSECTOR_MEDIAN_BASELINE.PPC).toBeCloseTo(0.58, 2)
    expect(SUBSECTOR_MEDIAN_BASELINE.Grinding).toBeCloseTo(0.023, 3)
  })
})

describe('plant map', () => {
  const at = (id: string) => {
    const p = plants.find((x) => x.id === id)!
    return project(p.lat!, p.lon!)
  }
  it('every plant has coordinates inside the map', () => {
    for (const p of plants) {
      expect(p.lat).toBeDefined()
      const { x, y } = project(p.lat!, p.lon!)
      expect(x).toBeGreaterThan(0)
      expect(x).toBeLessThan(MAP_WIDTH)
      expect(y).toBeGreaterThan(0)
      expect(y).toBeLessThan(MAP_HEIGHT)
    }
  })
  it('places plants in the right directions', () => {
    expect(at('P07').x).toBeLessThan(at('P08').x) // Mundra is west of Paradip
    expect(at('P01').y).toBeLessThan(at('P05').y) // Chittorgarh is north of Ariyalur
  })
  it('rejects a bad or half-given coordinate', () => {
    const rows = parseCsv(samplePlantsCsv).rows
    rows[1].latitude = 'north'
    rows[3].longitude = ''
    expect(validatePlants(rows).errors).toEqual([
      { row: 3, column: 'latitude', message: 'Must be a number' },
      { row: 5, column: 'longitude', message: 'Needed together with the other coordinate' },
    ])
  })
  it('works without coordinates', () => {
    const rows = parseCsv(samplePlantsCsv).rows.map(({ latitude, longitude, ...rest }) => rest)
    const result = validatePlants(rows)
    expect(result.errors).toEqual([])
    expect(result.plants[0].lat).toBeUndefined()
  })
})
