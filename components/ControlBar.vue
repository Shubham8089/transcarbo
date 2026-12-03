<script setup lang="ts">
import { PRICE_2040, PRICE_STRESS, PRICE_TODAY, SLIDER_MAX, SLIDER_STEP } from '~/utils/assumptions'
import { fmtPrice } from '~/utils/format'
import type { View } from '~/utils/engine'

const { view, price } = useCarbon()
const scenarios: { label: string; caption: string; view: View; price: number }[] = [
  { label: 'Today', caption: 'FY2026-27 targets, assumed price', view: 'today', price: PRICE_TODAY },
  { label: '2040', caption: 'Delayed transition (NGFS), assumed', view: '2040', price: PRICE_2040 },
  { label: 'Stress', caption: 'Net zero (NGFS ~$300/t), assumed', view: '2040', price: PRICE_STRESS },
]
const pick = (s: (typeof scenarios)[number]) => {
  view.value = s.view
  price.value = s.price
}
const active = (s: (typeof scenarios)[number]) => view.value === s.view && price.value === s.price
const viewLabel = computed(() => (view.value === 'today' ? 'FY2026-27' : '2040'))
</script>

<template>
  <section class="space-y-3">
    <p class="hidden text-sm text-slate-600 print:block">Scenario shown: {{ viewLabel }} at {{ fmtPrice(price) }} per tonne CO2.</p>
    <div class="grid gap-3 sm:grid-cols-3 print:hidden">
      <button
        v-for="s in scenarios"
        :key="s.label"
        class="rounded-lg border p-4 text-left"
        :class="active(s) ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-slate-200 hover:bg-slate-50'"
        @click="pick(s)"
      >
        <p class="text-sm text-slate-500">{{ s.label }}</p>
        <p class="text-xl font-bold">{{ fmtPrice(s.price) }}<span class="text-sm font-normal text-slate-500"> / tonne</span></p>
        <p class="mt-1 text-xs text-slate-500">{{ s.caption }}</p>
      </button>
    </div>
    <div class="rounded-lg border border-slate-200 p-4 print:hidden">
      <label class="mb-1 flex justify-between text-sm">
        <span class="text-slate-500">Adjust the carbon credit price ({{ viewLabel }} view)</span>
        <span class="font-medium">{{ fmtPrice(price) }} per tonne CO2</span>
      </label>
      <input v-model.number="price" type="range" min="0" :max="SLIDER_MAX" :step="SLIDER_STEP" class="w-full accent-blue-600" />
    </div>
  </section>
</template>
