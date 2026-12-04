<script setup lang="ts">
import { fmtBill, fmtPct, fmtPrice } from '~/utils/format'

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
</script>

<template>
  <div class="space-y-2">
    <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Transition risk · India's carbon market (CCTS) · physical climate risk is planned next</p>
    <h1 class="text-xl font-semibold">What carbon will cost</h1>
    <p class="text-sm text-slate-600">The rupee cost of being over each plant's government emission target, today and at 2040 carbon prices.</p>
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
      :sub="`at ${fmtPrice(price2040)} / t`"
      hint="Same calculation with targets tightened 2% a year and the assumed 2040 price."
    />
  </div>

  <section class="space-y-4 rounded-lg border border-slate-200 p-5">
    <h2 class="font-semibold">Plant split by category</h2>
    <SplitBar title="By type" :segments="byType" />
  </section>

  <p class="text-sm text-slate-600">
    Prices are assumptions. Open <NuxtLink to="/plants" class="text-blue-700 underline">Plants</NuxtLink> to change the price and see which plants drive the bill.
  </p>
</template>
