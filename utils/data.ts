import Papa from 'papaparse'

export type PlantType = 'Integrated' | 'Grinding unit'

export interface Plant {
  id: string
  name: string
  town: string
  state: string
  type: PlantType
  cementMt: number
  clinkerProducedMt: number
  clinkerShippedMt: number
  co2Kt: number
  revenueCr: number
  notes: string
  officialTarget?: number // tCO2 / t cement, FY2026-27
  lat?: number // optional, for the map
  lon?: number
}

export interface RowError {
  row: number
  column: string
  message: string
}

export const OFFICIAL_TARGET_COLUMN = 'official_target_gei_fy2026_27'

const NUMERIC: Record<string, keyof Plant> = {
  cement_output_fy2025_26_mt: 'cementMt',
  clinker_produced_fy2025_26_mt: 'clinkerProducedMt',
  clinker_shipped_fy2025_26_mt: 'clinkerShippedMt',
  scope1_co2_fy2025_26_kt: 'co2Kt',
  revenue_fy2025_26_inr_cr: 'revenueCr',
}
const TEXT = ['plant_id', 'plant_name', 'town', 'state', 'plant_type']
export const REQUIRED_COLUMNS = [...TEXT, ...Object.keys(NUMERIC)]

const isBlank = (v: unknown) => v === undefined || v === null || String(v).trim() === ''

// Rows are spreadsheet rows keyed by header. Row numbers in errors match the sheet (header = row 1).
export function validatePlants(rows: Record<string, unknown>[]): { plants: Plant[]; errors: RowError[] } {
  const errors: RowError[] = []
  const plants: Plant[] = []
  const headers = new Set(rows.flatMap((r) => Object.keys(r)))
  for (const col of REQUIRED_COLUMNS) {
    if (!headers.has(col)) errors.push({ row: 1, column: col, message: 'Required column is missing' })
  }
  if (errors.length) return { plants: [], errors }
  if (rows.length === 0) return { plants: [], errors: [{ row: 1, column: '-', message: 'File has no plant rows' }] }

  rows.forEach((r, i) => {
    const row = i + 2
    const before = errors.length
    for (const col of TEXT) {
      if (isBlank(r[col])) errors.push({ row, column: col, message: 'Value is required' })
    }
    const num: Record<string, number> = {}
    for (const col of Object.keys(NUMERIC)) {
      const n = isBlank(r[col]) ? NaN : Number(r[col])
      if (Number.isNaN(n)) errors.push({ row, column: col, message: 'Must be a number' })
      else if (n < 0) errors.push({ row, column: col, message: 'Must be 0 or more' })
      else num[col] = n
    }
    const type = String(r.plant_type ?? '').trim()
    if (!isBlank(r.plant_type) && type !== 'Integrated' && type !== 'Grinding unit') {
      errors.push({ row, column: 'plant_type', message: 'Must be "Integrated" or "Grinding unit"' })
    }
    let officialTarget: number | undefined
    if (!isBlank(r[OFFICIAL_TARGET_COLUMN])) {
      const t = Number(r[OFFICIAL_TARGET_COLUMN])
      if (Number.isNaN(t) || t <= 0) errors.push({ row, column: OFFICIAL_TARGET_COLUMN, message: 'Must be a number above 0' })
      else officialTarget = t
    }
    // Coordinates are optional (map only), but one without the other is an error.
    const coords: Record<string, number> = {}
    for (const col of ['latitude', 'longitude']) {
      if (isBlank(r[col])) continue
      const n = Number(r[col])
      if (Number.isNaN(n)) errors.push({ row, column: col, message: 'Must be a number' })
      else coords[col] = n
    }
    if ((isBlank(r.latitude) !== isBlank(r.longitude)) && !errors.some((e) => e.row === row && (e.column === 'latitude' || e.column === 'longitude'))) {
      errors.push({ row, column: isBlank(r.latitude) ? 'latitude' : 'longitude', message: 'Needed together with the other coordinate' })
    }
    const produced = num.clinker_produced_fy2025_26_mt
    const shipped = num.clinker_shipped_fy2025_26_mt
    if (shipped !== undefined && produced !== undefined && shipped > produced) {
      errors.push({ row, column: 'clinker_shipped_fy2025_26_mt', message: 'Cannot be more than clinker produced' })
    }
    if (type === 'Integrated' && num.cement_output_fy2025_26_mt === 0) {
      errors.push({ row, column: 'cement_output_fy2025_26_mt', message: 'Must be above 0 for an integrated plant' })
    }
    if (type === 'Integrated' && shipped > 0 && shipped === produced) {
      errors.push({ row, column: 'clinker_shipped_fy2025_26_mt', message: 'Must be less than clinker produced (the plant needs clinker for its own cement)' })
    }
    if (errors.length > before) return
    plants.push({
      id: String(r.plant_id).trim(),
      name: String(r.plant_name).trim(),
      town: String(r.town).trim(),
      state: String(r.state).trim(),
      type: type as PlantType,
      cementMt: num.cement_output_fy2025_26_mt,
      clinkerProducedMt: produced,
      clinkerShippedMt: shipped,
      co2Kt: num.scope1_co2_fy2025_26_kt,
      revenueCr: num.revenue_fy2025_26_inr_cr,
      notes: isBlank(r.notes) ? '' : String(r.notes).trim(),
      officialTarget,
      lat: coords.latitude,
      lon: coords.longitude,
    })
  })
  return errors.length ? { plants: [], errors } : { plants, errors }
}

export function parseCsv(text: string) {
  const parsed = Papa.parse<Record<string, unknown>>(text, { header: true, skipEmptyLines: true })
  return { rows: parsed.data, columns: parsed.meta.fields ?? [] }
}
