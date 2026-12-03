<script setup lang="ts">
import { RAG_AMBER, RAG_RED } from '~/utils/assumptions'
import { fmtBill, fmtIntensity, fmtPct } from '~/utils/format'

const { plants, ranked } = useCarbon()
const mode = ref<'table' | 'map'>('table')
const sortBy = ref<'bill' | 'intensity'>('bill')
const rows = computed(() => [...ranked.value].sort((a, b) => (sortBy.value === 'bill' ? b.billCr - a.billCr : b.intensity - a.intensity)))
const hasCoordinates = computed(() => plants.value.some((p) => p.lat !== undefined && p.lon !== undefined))
const selectedId = ref<string | null>(null)
const selected = computed(() => ranked.value.find((r) => r.plant.id === selectedId.value) ?? ranked.value[0])

// Full screen shows just this module (controls, table or map, and detail).
const root = ref<HTMLElement | null>(null)
const canFullScreen = ref(false)
const isFullScreen = ref(false)
const sync = () => (isFullScreen.value = document.fullscreenElement === root.value)
onMounted(() => {
  canFullScreen.value = document.fullscreenEnabled
  document.addEventListener('fullscreenchange', sync)
})
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', sync))
const toggleFullScreen = () => (document.fullscreenElement ? document.exitFullscreen() : root.value?.requestFullscreen())
</script>

<template>
  <div ref="root" class="space-y-6" :class="isFullScreen ? 'overflow-auto bg-white p-8' : ''">
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-semibold">Plants</h1>
      <button v-if="canFullScreen" class="rounded-md border border-slate-300 px-3 py-1.5 text-sm print:hidden" @click="toggleFullScreen">{{ isFullScreen ? 'Exit full screen' : 'Full screen' }}</button>
    </div>

    <ControlBar />

    <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
      <section class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="inline-flex rounded-md border border-slate-200 p-0.5 text-sm">
            <button class="rounded px-3 py-1" :class="mode === 'table' ? 'bg-blue-600 text-white' : 'text-slate-600'" @click="mode = 'table'">Table</button>
            <button
              class="rounded px-3 py-1 disabled:cursor-not-allowed disabled:opacity-40"
              :class="mode === 'map' ? 'bg-blue-600 text-white' : 'text-slate-600'"
              :disabled="!hasCoordinates"
              :title="hasCoordinates ? '' : 'Add latitude and longitude columns to the upload to see the map'"
              @click="mode = 'map'"
            >Map</button>
          </div>
          <div v-if="mode === 'table' || !hasCoordinates" class="inline-flex rounded-md border border-slate-200 p-0.5 text-sm">
            <button class="rounded px-3 py-1" :class="sortBy === 'bill' ? 'bg-blue-600 text-white' : 'text-slate-600'" @click="sortBy = 'bill'">Absolute (₹)</button>
            <button class="rounded px-3 py-1" :class="sortBy === 'intensity' ? 'bg-blue-600 text-white' : 'text-slate-600'" @click="sortBy = 'intensity'">Intensity</button>
          </div>
        </div>

        <div v-if="mode === 'table' || !hasCoordinates" class="rounded-lg border border-slate-200">
          <table class="w-full text-sm [&_td]:px-3 [&_th]:px-3">
            <thead class="bg-slate-50 text-left text-slate-500">
              <tr>
                <th class="py-3">Plant</th>
                <th class="text-right"><Hint align="right" text="CO2 per tonne of cement, then the limit for this plant. Targets are assumed unless a plant is marked Official.">Intensity → target</Hint></th>
                <th class="text-right">Bill</th>
                <th class="text-right">% of plant revenue</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="r in rows"
                :key="r.plant.id"
                class="cursor-pointer border-t border-slate-100 hover:bg-slate-50"
                :class="selected.plant.id === r.plant.id ? 'bg-blue-50' : ''"
                @click="selectedId = r.plant.id"
              >
                <td class="py-2">
                  <div class="flex items-center gap-2"><RagDot :rag="r.rag" /><span class="font-medium">{{ r.plant.id }} {{ r.plant.name.replace('Nimbus ', '') }}</span></div>
                  <div class="pl-[18px] text-xs text-slate-500">{{ r.plant.type }}</div>
                </td>
                <td class="whitespace-nowrap text-right">
                  {{ fmtIntensity(r.intensity) }} → {{ fmtIntensity(r.target) }}
                  <span v-if="r.targetSource === 'Official'" class="ml-1 rounded bg-green-100 px-1 text-xs text-green-800">Official</span>
                </td>
                <td class="whitespace-nowrap text-right font-medium" :class="r.billCr < 0 ? 'text-green-700' : ''">{{ fmtBill(r.billCr) }}</td>
                <td class="text-right">{{ fmtPct(r.billCr / r.plant.revenueCr) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="rounded-lg border border-slate-200 p-5">
          <PlantMap :selected-id="selected.plant.id" @select="selectedId = $event" />
          <p class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span><span class="mr-1 inline-block h-2 w-2 rounded-full bg-red-500" />{{ fmtPct(RAG_RED, 0) }}+ of Nimbus bill</span>
            <span><span class="mr-1 inline-block h-2 w-2 rounded-full bg-amber-400" />{{ fmtPct(RAG_AMBER, 0) }}–{{ fmtPct(RAG_RED, 0) }}</span>
            <span><span class="mr-1 inline-block h-2 w-2 rounded-full bg-green-500" />under {{ fmtPct(RAG_AMBER, 0) }}</span>
            <span>Dot size = bill</span>
          </p>
        </div>
      </section>
      <div class="lg:sticky lg:top-4"><PlantDetail :result="selected" /></div>
    </div>
  </div>
</template>
