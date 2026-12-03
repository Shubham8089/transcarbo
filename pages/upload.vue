<script setup lang="ts">
import sampleCsv from '../data/nimbus_cement_plants.csv?raw'
import { OFFICIAL_TARGET_COLUMN, parseCsv, validatePlants, type RowError } from '~/utils/data'
import { downloadTemplate, readXlsx } from '~/utils/xlsx'

const { sourceName, setDataset, resetDataset } = useCarbon()
const errors = ref<RowError[]>([])
const message = ref('')

async function onFile(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  errors.value = []
  message.value = ''
  const name = file.name.toLowerCase()
  try {
    if (!name.endsWith('.csv') && !name.endsWith('.xlsx')) throw new Error('Use a .xlsx or .csv file')
    const rows = name.endsWith('.csv') ? parseCsv(await file.text()).rows : await readXlsx(await file.arrayBuffer())
    const result = validatePlants(rows)
    if (result.errors.length) errors.value = result.errors
    else {
      setDataset(result.plants, `Uploaded: ${file.name}`)
      message.value = `Loaded ${result.plants.length} plants. All screens now use this file.`
    }
  } catch (err) {
    errors.value = [{ row: 0, column: '-', message: err instanceof Error && err.message.startsWith('Use') ? err.message : 'This file could not be read. Use the template as a starting point.' }]
  }
  input.value = ''
}
const reset = () => {
  resetDataset()
  errors.value = []
  message.value = 'Back to Nimbus sample data.'
}
</script>

<template>
  <section class="space-y-4 rounded-lg border border-slate-200 p-6">
    <h1 class="text-lg font-semibold">Upload plant data and official targets</h1>
    <p class="text-sm text-slate-600">
      Start from the template (the 9 Nimbus plants). Fill the optional <code class="rounded bg-slate-100 px-1">{{ OFFICIAL_TARGET_COLUMN }}</code> column with each plant's notified FY2026-27 target
      (tCO2 per tonne of cement). Plants with a target are marked "Official"; the others stay "Assumed".
    </p>
    <p class="rounded-md bg-slate-50 p-3 text-sm text-slate-700">Your file is read in this browser. Nothing is sent to a server.</p>
    <div class="flex flex-wrap items-center gap-3">
      <button class="rounded-md border border-slate-300 px-3 py-2 text-sm" @click="downloadTemplate(sampleCsv)">Download template (.xlsx)</button>
      <label class="cursor-pointer rounded-md bg-blue-600 px-3 py-2 text-sm text-white">
        Upload .xlsx or .csv
        <input type="file" accept=".xlsx,.csv" class="hidden" @change="onFile" />
      </label>
      <button class="rounded-md border border-slate-300 px-3 py-2 text-sm" @click="reset">Reset to sample data</button>
    </div>
    <p class="text-sm text-slate-500">Current data: {{ sourceName }}</p>
    <p v-if="message" class="text-sm text-green-700">{{ message }}</p>
    <div v-if="errors.length" class="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
      <p class="mb-1 font-medium">Nothing was loaded. Fix these and upload again:</p>
      <ul class="list-disc pl-5">
        <li v-for="(e, i) in errors" :key="i">Row {{ e.row }}, {{ e.column }}: {{ e.message }}</li>
      </ul>
    </div>
  </section>
</template>
