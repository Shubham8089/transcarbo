<script setup lang="ts">
import { RAG_AMBER, RAG_RED } from '~/utils/assumptions'
import { SUBSECTOR_MEDIAN_BASELINE } from '~/utils/peers'
import { fmtBill, fmtCr, fmtIntensity, fmtPct, fmtPrice } from '~/utils/format'
import type { Plant } from '~/utils/data'

const { plants, ranked, view, price, price2040, results2040, todayBill, bill2040, revenue } = useCarbon()
const selectedId = ref<string | null>(null)
const mode = ref<'list' | 'map'>('list')
const selected = computed(() => ranked.value.find((r) => r.plant.id === selectedId.value) ?? ranked.value[0])

// Plants that drive the 2040 bill (red = 15% or more of it).
const drivers = computed(() => results2040.value.filter((r) => r.rag === 'red'))
const driverShare = computed(() => drivers.value.reduce((s, r) => s + r.share, 0))

// Company-level intensity of one plant type, for the peer comparison.
const groupIntensity = (type: Plant['type']) => {
  const group = ranked.value.filter((r) => r.plant.type === type)
  if (!group.length) return undefined
  return group.reduce((s, r) => s + r.plant.co2Kt, 0) / 1000 / group.reduce((s, r) => s + r.equivalentMt, 0)
}
const integrated = computed(() => groupIntensity('Integrated'))
const peerDelta = computed(() => (integrated.value === undefined ? 0 : integrated.value / SUBSECTOR_MEDIAN_BASELINE.PPC - 1))
const peerRows = computed(() => [
  { label: 'Integrated plants', nimbus: integrated.value, median: SUBSECTOR_MEDIAN_BASELINE.PPC, peers: 'notified PPC cement plants' },
  { label: 'Grinding units', nimbus: groupIntensity('Grinding unit'), median: SUBSECTOR_MEDIAN_BASELINE.Grinding, peers: 'notified grinding units' },
].filter((r) => r.nimbus !== undefined))
const hasCoordinates = computed(() => plants.value.some((p) => p.lat !== undefined && p.lon !== undefined))
const viewLabel = computed(() => (view.value === 'today' ? 'FY2026-27' : '2040'))
const print = () => window.print()
</script>

<template>
  <div class="flex items-start justify-between gap-6">
    <div class="space-y-2">
      <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Transition risk · India's carbon market (CCTS) · physical climate risk is planned next</p>
      <h1 class="text-xl font-semibold leading-snug">
        Carbon credits cost Nimbus <span class="text-blue-700">{{ fmtBill(todayBill) }}</span> today ({{ fmtPct(todayBill / revenue) }} of revenue)
        and <span class="text-blue-700">{{ fmtBill(bill2040) }}</span> by 2040 at {{ fmtPrice(price2040) }} per tonne, {{ fmtPct(bill2040 / revenue) }} of revenue.
        <span v-if="drivers.length" class="font-normal text-slate-600">{{ drivers.length }} of {{ plants.length }} plants drive {{ fmtPct(driverShare, 0) }} of the 2040 bill.</span>
      </h1>
    </div>
    <button class="shrink-0 rounded-md border border-slate-300 px-3 py-2 text-sm print:hidden" @click="print">Print / save as PDF</button>
  </div>

  <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    <KpiCard label="Today (FY2026-27)" :value="fmtBill(todayBill)" :sub="`${fmtPct(todayBill / revenue)} of revenue`" hint="Expected cost of carbon credits for the first full compliance year, at the assumed price." />
    <KpiCard label="By 2040" :value="fmtBill(bill2040)" :sub="`at ${fmtPrice(price2040)} / t${todayBill > 0 ? ` · ${(bill2040 / todayBill).toFixed(0)}× today` : ''}`" hint="Same calculation with targets tightened 2% a year and the assumed 2040 price." />
    <KpiCard label="2040 as % of revenue" :value="fmtPct(bill2040 / revenue)" :sub="`of ${fmtCr(revenue)} FY2025-26 revenue`" />
    <KpiCard v-if="integrated !== undefined" label="Intensity vs peers" :value="fmtIntensity(integrated)" :sub="`${peerDelta >= 0 ? '+' : ''}${(peerDelta * 100).toFixed(0)}% vs ${fmtIntensity(SUBSECTOR_MEDIAN_BASELINE.PPC)} peer median (integrated)`" hint="CO2 per tonne of cement across Nimbus integrated plants, compared with the median of real notified plants of the same type." />
  </div>

  <ControlBar />

  <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
    <section class="rounded-lg border border-slate-200 p-5">
      <div class="mb-3 flex items-center justify-between gap-3">
        <h2 class="font-semibold">Where the bill comes from</h2>
        <div class="inline-flex rounded-md border border-slate-200 p-0.5 text-sm print:hidden">
          <button class="rounded px-3 py-1" :class="mode === 'list' ? 'bg-blue-600 text-white' : 'text-slate-600'" @click="mode = 'list'">List</button>
          <button
            class="rounded px-3 py-1 disabled:cursor-not-allowed disabled:opacity-40"
            :class="mode === 'map' ? 'bg-blue-600 text-white' : 'text-slate-600'"
            :disabled="!hasCoordinates"
            :title="hasCoordinates ? '' : 'Add latitude and longitude columns to the upload to see the map'"
            @click="mode = 'map'"
          >Map</button>
        </div>
      </div>
      <p class="mb-3 text-xs text-slate-500">{{ viewLabel }} at {{ fmtPrice(price) }} per tonne. Select a plant to see why.</p>
      <PlantBars v-if="mode === 'list' || !hasCoordinates" :selected-id="selected.plant.id" @select="selectedId = $event" />
      <PlantMap v-else :selected-id="selected.plant.id" @select="selectedId = $event" />
      <p class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        <span><span class="mr-1 inline-block h-2 w-2 rounded-full bg-red-500" />{{ fmtPct(RAG_RED, 0) }}+ of Nimbus bill</span>
        <span><span class="mr-1 inline-block h-2 w-2 rounded-full bg-amber-400" />{{ fmtPct(RAG_AMBER, 0) }}–{{ fmtPct(RAG_RED, 0) }}</span>
        <span><span class="mr-1 inline-block h-2 w-2 rounded-full bg-green-500" />under {{ fmtPct(RAG_AMBER, 0) }}</span>
        <span v-if="mode === 'map' && hasCoordinates">Dot size = bill</span>
      </p>
    </section>
    <div class="lg:sticky lg:top-4"><PlantDetail :result="selected" /></div>
  </div>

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
