<script setup lang="ts">
import { PRICE_2040, PRICE_STRESS, PRICE_TODAY, SLIDER_MAX, SLIDER_STEP } from '~/utils/assumptions'
import { fmtPrice } from '~/utils/format'
import type { View } from '~/utils/engine'

const { view, price, priceToday, price2040 } = useCarbon()
const views: { id: View; label: string }[] = [
  { id: 'today', label: 'Today (FY2026-27)' },
  { id: '2040', label: '2040' },
]
const chips: { label: string; view: View; price: number }[] = [
  { label: 'Today', view: 'today', price: PRICE_TODAY },
  { label: '2040', view: '2040', price: PRICE_2040 },
  { label: 'Stress', view: '2040', price: PRICE_STRESS },
]
const pick = (c: (typeof chips)[number]) => {
  view.value = c.view
  price.value = c.price
}
const active = (c: (typeof chips)[number]) => view.value === c.view && price.value === c.price
</script>

<template>
  <section class="space-y-4 rounded-lg border border-slate-200 p-4">
    <div class="flex flex-wrap items-center gap-6">
      <div class="inline-flex rounded-md border border-slate-200 p-0.5">
        <button
          v-for="v in views"
          :key="v.id"
          class="rounded px-3 py-1 text-sm"
          :class="view === v.id ? 'bg-blue-600 text-white' : 'text-slate-600'"
          @click="view = v.id"
        >
          {{ v.label }}
        </button>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-sm text-slate-500">Price presets</span>
        <button
          v-for="c in chips"
          :key="c.label"
          class="rounded-full border px-3 py-1 text-sm"
          :class="active(c) ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600'"
          @click="pick(c)"
        >
          {{ c.label }} {{ fmtPrice(c.price) }}
        </button>
      </div>
    </div>
    <div>
      <label class="mb-1 flex justify-between text-sm">
        <span class="text-slate-500">Assumed carbon credit price, {{ view === 'today' ? 'FY2026-27' : '2040' }}</span>
        <span class="font-medium">{{ fmtPrice(price) }} per tonne CO2</span>
      </label>
      <input v-model.number="price" type="range" min="0" :max="SLIDER_MAX" :step="SLIDER_STEP" class="w-full" />
      <p class="mt-1 text-xs text-slate-500">Today {{ fmtPrice(priceToday) }} · 2040 {{ fmtPrice(price2040) }}. The slider changes the price of the view on screen.</p>
    </div>
  </section>
</template>
