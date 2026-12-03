<script setup lang="ts">
import { fmtBill, fmtIntensity, fmtNum, fmtPct } from '~/utils/format'

const { ranked } = useCarbon()
const sortBy = ref<'bill' | 'intensity'>('bill')
const rows = computed(() => [...ranked.value].sort((a, b) => (sortBy.value === 'bill' ? b.billCr - a.billCr : b.intensity - a.intensity)))
const selectedId = ref<string | null>(null)
const selected = computed(() => ranked.value.find((r) => r.plant.id === selectedId.value))
</script>

<template>
  <ControlBar />

  <section class="space-y-3">
    <div class="flex items-center justify-between">
      <h1 class="font-semibold">All plants</h1>
      <div class="inline-flex rounded-md border border-slate-200 p-0.5 text-sm">
        <button class="rounded px-3 py-1" :class="sortBy === 'bill' ? 'bg-blue-600 text-white' : 'text-slate-600'" @click="sortBy = 'bill'">Absolute (₹)</button>
        <button class="rounded px-3 py-1" :class="sortBy === 'intensity' ? 'bg-blue-600 text-white' : 'text-slate-600'" @click="sortBy = 'intensity'">Intensity</button>
      </div>
    </div>
    <div class="overflow-x-auto rounded-lg border border-slate-200">
      <table class="w-full text-sm">
        <thead class="bg-slate-50 text-left text-slate-500">
          <tr>
            <th class="p-2">#</th><th>Plant</th><th>Type</th><th class="text-right">CO2 (kt)</th><th class="text-right">Intensity</th>
            <th class="text-right">Target</th><th class="text-right">Gap (kt)</th><th class="text-right">Bill</th><th class="text-right">% of plant revenue</th><th class="p-2" />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(r, i) in rows"
            :key="r.plant.id"
            class="cursor-pointer border-t border-slate-100 hover:bg-slate-50"
            :class="selectedId === r.plant.id ? 'bg-blue-50' : ''"
            @click="selectedId = r.plant.id"
          >
            <td class="p-2">{{ i + 1 }}</td>
            <td class="font-medium">{{ r.plant.id }} {{ r.plant.name.replace('Nimbus ', '') }}</td>
            <td>{{ r.plant.type }}</td>
            <td class="text-right">{{ fmtNum(r.plant.co2Kt) }}</td>
            <td class="text-right">{{ fmtIntensity(r.intensity) }}</td>
            <td class="text-right">{{ fmtIntensity(r.target) }} <span class="rounded bg-slate-100 px-1 text-xs">{{ r.targetSource }}</span></td>
            <td class="text-right">{{ fmtNum(r.gapKt, 1) }}</td>
            <td class="text-right font-medium" :class="r.billCr < 0 ? 'text-green-700' : ''">{{ fmtBill(r.billCr) }}</td>
            <td class="text-right">{{ fmtPct(r.billCr / r.plant.revenueCr) }}</td>
            <td class="p-2"><RagDot :rag="r.rag" /></td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="!selected" class="text-sm text-slate-500">Select a plant to see why it is exposed.</p>
    <PlantDetail v-else :result="selected" />
  </section>
</template>
