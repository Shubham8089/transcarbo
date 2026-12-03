<script setup lang="ts">
import { SUBSECTOR_MEDIAN_BASELINE } from '~/utils/peers'
import { fmtBill, fmtCr, fmtIntensity, fmtPct } from '~/utils/format'
import type { Plant } from '~/utils/data'

const { ranked, todayBill, bill2040, revenue } = useCarbon()
const selectedId = ref<string | null>(null)
const selected = computed(() => ranked.value.find((r) => r.plant.id === selectedId.value) ?? ranked.value[0])

// Company-level intensity of one plant type, for the peer card.
const groupIntensity = (type: Plant['type']) => {
  const group = ranked.value.filter((r) => r.plant.type === type)
  if (!group.length) return undefined
  return group.reduce((s, r) => s + r.plant.co2Kt, 0) / 1000 / group.reduce((s, r) => s + r.equivalentMt, 0)
}
const peerRows = computed(() => [
  { label: 'Integrated plants', nimbus: groupIntensity('Integrated'), median: SUBSECTOR_MEDIAN_BASELINE.PPC, peers: 'notified PPC cement plants' },
  { label: 'Grinding units', nimbus: groupIntensity('Grinding unit'), median: SUBSECTOR_MEDIAN_BASELINE.Grinding, peers: 'notified grinding units' },
].filter((r) => r.nimbus !== undefined))
</script>

<template>
  <p class="text-sm text-slate-600">
    Transition risk: the cost of India's carbon market (CCTS). Physical climate risk (floods, heat, water stress) is planned next.
  </p>

  <section class="rounded-lg border border-slate-200 p-6">
    <p class="text-sm text-slate-500">Expected carbon credit bill, all 9 plants</p>
    <p class="mt-1 text-3xl font-bold">{{ fmtBill(todayBill) }} today <span class="text-slate-400">→</span> {{ fmtBill(bill2040) }} by 2040</p>
    <p class="mt-1 text-sm text-slate-600">2040 bill is {{ fmtPct(bill2040 / revenue) }} of FY2025-26 revenue ({{ fmtCr(revenue) }}).</p>
    <p class="mt-3 text-xs text-slate-500">If credits aren't bought, the penalty is twice the bill: {{ fmtBill(2 * todayBill) }} / {{ fmtBill(2 * bill2040) }}.</p>
  </section>

  <ControlBar />

  <section class="space-y-4">
    <div class="flex flex-wrap gap-2">
      <button
        v-for="(r, i) in ranked"
        :key="r.plant.id"
        class="rounded-md border px-3 py-2 text-left text-sm"
        :class="selected.plant.id === r.plant.id ? 'border-blue-600 bg-blue-50' : 'border-slate-200'"
        @click="selectedId = r.plant.id"
      >
        <div class="flex items-center gap-2"><RagDot :rag="r.rag" /><span class="font-medium">{{ i + 1 }}. {{ r.plant.id }} {{ r.plant.town }}</span></div>
        <div class="text-xs text-slate-500">{{ fmtBill(r.billCr) }}</div>
      </button>
    </div>
    <PlantDetail :result="selected" />
  </section>

  <section class="rounded-lg border border-slate-200 p-5">
    <h2 class="mb-3 font-semibold">Nimbus vs notified peers (CO2 per tonne, FY2023-24 baseline)</h2>
    <table class="w-full text-sm">
      <thead class="text-left text-slate-500"><tr><th class="py-1">Group</th><th>Nimbus (FY2025-26)</th><th>Peer median</th></tr></thead>
      <tbody>
        <tr v-for="r in peerRows" :key="r.label" class="border-t border-slate-100">
          <td class="py-2">{{ r.label }}</td>
          <td>{{ fmtIntensity(r.nimbus!) }}</td>
          <td>{{ fmtIntensity(r.median) }} <span class="text-xs text-slate-500">({{ r.peers }})</span></td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
