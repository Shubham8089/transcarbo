import { OFFICIAL_TARGET_COLUMN, parseCsv } from './data'

// ExcelJS is loaded only when the user downloads the template or uploads a file.
const loadExcelJS = async () => (await import('exceljs')).default

const cellValue = (v: any): unknown => {
  if (v && typeof v === 'object') {
    if ('result' in v) return v.result
    if ('text' in v) return v.text
    if ('richText' in v) return v.richText.map((t: { text: string }) => t.text).join('')
  }
  return v
}

export async function readXlsx(buffer: ArrayBuffer): Promise<Record<string, unknown>[]> {
  const ExcelJS = await loadExcelJS()
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(buffer)
  const sheet = workbook.worksheets[0]
  if (!sheet) return []
  const headers: string[] = []
  sheet.getRow(1).eachCell({ includeEmpty: true }, (cell, col) => {
    headers[col] = String(cellValue(cell.value) ?? '').trim()
  })
  const rows: Record<string, unknown>[] = []
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return
    const record: Record<string, unknown> = {}
    headers.forEach((h, col) => {
      if (h) record[h] = cellValue(row.getCell(col).value) ?? ''
    })
    if (Object.values(record).some((v) => String(v).trim() !== '')) rows.push(record)
  })
  return rows
}

// Template = the sample plant file plus the optional official-target column.
export async function downloadTemplate(sampleCsv: string) {
  const ExcelJS = await loadExcelJS()
  const { rows, columns } = parseCsv(sampleCsv)
  const headers = [...columns, OFFICIAL_TARGET_COLUMN]
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('Plants')
  sheet.addRow(headers)
  for (const r of rows) {
    sheet.addRow(headers.map((h) => {
      const v = String(r[h] ?? '').trim()
      return v === '' ? null : Number.isFinite(Number(v)) ? Number(v) : v
    }))
  }
  sheet.getRow(1).font = { bold: true }
  const buffer = await workbook.xlsx.writeBuffer()
  const url = URL.createObjectURL(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'transcarbo_plant_template.xlsx'
  a.click()
  URL.revokeObjectURL(url)
}
