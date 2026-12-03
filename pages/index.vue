<script setup lang="ts">
import { RAG_AMBER, RAG_RED } from '~/utils/assumptions'
import { fmtBill, fmtPct, fmtPrice } from '~/utils/format'
import type { Rag } from '~/utils/engine'

const { plants, results2040, todayBill, bill2040, revenue, priceToday, price2040 } = useCarbon()

const integrated = computed(() => plants.value.filter((p) => p.type === 'Integrated').length)
const states = computed(() => new Set(plants.value.map((p) => p.state)).size)

// Share of the 2040 bill held by a group of plants (never below zero for display).
const shareOf = (rows: { billCr: number }[]) => (bill2040.value > 0 ? Math.max(rows.reduce((s, r) => s + r.billCr, 0), 0) / bill2040.value : 0)
const pct = (share: number) => fmtPct(share, share < 0.1 ? 1 : 0)

const byType = computed(() =>
  (['Integrated', 'Grinding unit'] as const).map((type, i) => {
    const rows = results2040.value.filter((r) => r.plant.type === type)
    return {
      label: type === 'Integrated' ? 'Integrated plants' : 'Grinding units',
      share: shareOf(rows),
      colour: ['bg-blue-600', 'bg-slate-400'][i],
      note: `${rows.length} plants · ${pct(shareOf(rows))} of the 2040 bill`,
    }
  }),
)

const exposureGroups: { rag: Rag; label: string; colour: string }[] = [
  { rag: 'red', label: `High (${fmtPct(RAG_RED, 0)}+ of the bill)`, colour: 'bg-red-500' },
  { rag: 'amber', label: `Medium (${fmtPct(RAG_AMBER, 0)}–${fmtPct(RAG_RED, 0)})`, colour: 'bg-amber-400' },
  { rag: 'green', label: `Low (under ${fmtPct(RAG_AMBER, 0)})`, colour: 'bg-green-500' },
]
const byExposure = computed(() =>
  exposureGroups.map((g) => {
    const rows = results2040.value.filter((r) => r.rag === g.rag).sort((x, y) => y.billCr - x.billCr)
    return { label: g.label, share: shareOf(rows), colour: g.colour, note: `${rows.length} plants${rows.length ? ` (${rows.map((r) => r.plant.id).join(', ')})` : ''} · ${pct(shareOf(rows))}` }
  }),
)
</script>

<template>
  <div class="space-y-2">
    <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Transition risk · India's carbon market (CCTS) · physical climate risk is planned next</p>
    <h1 class="text-xl font-semibold">Nimbus Cement: what carbon will cost</h1>
  </div>

  <div class="grid gap-3 sm:grid-cols-3">
    <KpiCard label="Total plants" :value="String(plants.length)" :sub="`${integrated} integrated · ${plants.length - integrated} grinding units · ${states} states`" />
    <KpiCard
      label="Expected bill this year"
      :value="fmtBill(todayBill)"
      :sub="`${fmtPct(todayBill / revenue)} of revenue · FY2026-27 at ${fmtPrice(priceToday)} / t`"
      hint="Expected cost of carbon credits for the first full compliance year, at the assumed price."
    />
    <KpiCard
      label="Expected bill by 2040"
      :value="fmtBill(bill2040)"
      :sub="`${fmtPct(bill2040 / revenue)} of revenue · at ${fmtPrice(price2040)} / t`"
      hint="Same calculation with targets tightened 2% a year and the assumed 2040 price."
    />
  </div>

  <section class="space-y-6 rounded-lg border border-slate-200 p-5">
    <h2 class="font-semibold">Plant split by category</h2>
    <SplitBar title="By type" :segments="byType" />
    <SplitBar title="By exposure (share of the 2040 bill)" :segments="byExposure" />
  </section>

  <p class="text-sm text-slate-600">
    Prices are assumptions. Change them and see where the bill comes from in the <NuxtLink to="/report" class="text-blue-700 underline">Report</NuxtLink>,
    or open <NuxtLink to="/plants" class="text-blue-700 underline">Plants</NuxtLink> for plant-by-plant detail.
  </p>
</template>
