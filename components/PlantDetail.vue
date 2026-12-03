<script setup lang="ts">
import { peerFor, SUBSECTOR_MEDIAN_BASELINE } from '~/utils/peers'
import { CLINKER_DEPENDENCY } from '~/utils/dependencies'
import { fmtBill, fmtIntensity, fmtNum, fmtPct } from '~/utils/format'
import type { PlantResult } from '~/utils/engine'

const props = defineProps<{ result: PlantResult }>()
const { view, totalCo2Kt } = useCarbon()
const p = computed(() => props.result.plant)
const peer = computed(() => peerFor(p.value.id))
const median = computed(() => SUBSECTOR_MEDIAN_BASELINE[props.result.subSector])
const vsMedian = computed(() => props.result.intensity / median.value - 1)
const sector = computed(() => (props.result.subSector === 'PPC' ? 'PPC cement' : 'grinding'))
const viewLabel = computed(() => (view.value === 'today' ? 'FY2026-27' : '2040'))
</script>

<template>
  <section class="space-y-5 rounded-lg border border-slate-200 p-5">
    <header class="flex flex-wrap items-center gap-3">
      <RagDot :rag="result.rag" />
      <h2 class="text-lg font-semibold">{{ p.id }} {{ p.name }}</h2>
      <span class="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{{ p.type }}</span>
      <span class="text-sm text-slate-500">{{ p.town }}, {{ p.state }}</span>
    </header>

    <div class="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-2">
      <div class="rounded-md bg-slate-50 p-3">
        <p class="text-sm text-slate-500"><Hint text="Credits to buy × the assumed price per credit.">Expected bill</Hint></p>
        <p class="mt-1 whitespace-nowrap text-xl font-bold" :class="result.billCr < 0 ? 'text-green-700' : ''">{{ fmtBill(result.billCr) }}</p>
        <p class="mt-1 text-xs text-slate-500">{{ viewLabel }} · <Hint text="If the plant does not buy the credits, the fine is twice the bill (Rule 6).">penalty case</Hint> {{ fmtBill(result.penaltyCr) }}</p>
      </div>
      <div class="rounded-md bg-slate-50 p-3">
        <p class="text-sm text-slate-500"><Hint text="Tonnes of CO2 above the target. Each tonne needs one carbon credit.">Credits to buy</Hint></p>
        <p class="mt-1 whitespace-nowrap text-xl font-bold">{{ result.gapKt >= 0 ? '' : '−' }}{{ fmtNum(Math.abs(result.gapKt), 1) }} kt</p>
        <p class="mt-1 text-xs text-slate-500">{{ result.gapKt >= 0 ? 'above target' : 'credits earned' }} on {{ fmtNum(result.equivalentMt, 2) }} Mt of output</p>
      </div>
      <div class="rounded-md bg-slate-50 p-3">
        <p class="text-sm text-slate-500">Share of Nimbus bill</p>
        <p class="mt-1 whitespace-nowrap text-xl font-bold">{{ fmtPct(result.share) }}</p>
        <p class="mt-1 text-xs text-slate-500">{{ fmtPct(p.co2Kt / totalCo2Kt) }} of Nimbus CO2 · {{ fmtNum(p.co2Kt) }} kt</p>
      </div>
    </div>

    <div>
      <h3 class="text-sm font-medium"><Hint text="CO2 released per tonne of cement made. Lower is better.">Intensity</Hint> vs <Hint text="The CO2-per-tonne limit for this plant. 'Assumed' unless you upload the official target.">target</Hint> and real peer</h3>
      <IntensityScale
        :intensity="result.intensity"
        :target="result.target"
        :peer="peer?.baseline"
        :peer-label="peer ? `${peer.label} (FY2023-24)` : undefined"
        :target-tag="`${viewLabel}, ${result.targetSource}`"
      />
    </div>

    <ul class="list-disc space-y-1 border-t border-slate-100 pt-4 pl-5 text-sm text-slate-700">
      <li>
        Intensity {{ fmtIntensity(result.intensity) }} is {{ fmtPct(Math.abs(vsMedian), 0) }} {{ vsMedian >= 0 ? 'above' : 'below' }} the median of notified {{ sector }} plants ({{ fmtIntensity(median) }}).
      </li>
      <li v-if="p.notes">{{ p.notes }}.</li>
      <li v-if="CLINKER_DEPENDENCY[p.id]">{{ CLINKER_DEPENDENCY[p.id] }}</li>
      <li>Not counted by CCTS, so these cut the bill: biomass and waste-derived fuels, renewable power, captured carbon, power exported from the plant.</li>
    </ul>
  </section>
</template>
