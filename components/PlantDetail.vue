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
</script>

<template>
  <section class="space-y-4 rounded-lg border border-slate-200 p-5">
    <header class="flex items-center gap-3">
      <RagDot :rag="result.rag" />
      <h2 class="text-lg font-semibold">{{ p.id }} {{ p.name }}</h2>
      <span class="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{{ p.type }}</span>
      <span class="text-sm text-slate-500">{{ p.town }}, {{ p.state }}</span>
    </header>

    <dl class="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
      <div><dt class="text-slate-500">CO2 (FY2025-26)</dt><dd class="font-medium">{{ fmtNum(p.co2Kt) }} kt</dd></div>
      <div><dt class="text-slate-500">Equivalent output</dt><dd class="font-medium">{{ fmtNum(result.equivalentMt, 2) }} Mt</dd></div>
      <div><dt class="text-slate-500">Intensity</dt><dd class="font-medium">{{ fmtIntensity(result.intensity) }} t/t</dd></div>
      <div>
        <dt class="text-slate-500">Target ({{ view === 'today' ? 'FY2026-27' : '2040' }})</dt>
        <dd class="font-medium">{{ fmtIntensity(result.target) }} t/t <span class="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-normal">{{ result.targetSource }}</span></dd>
      </div>
      <div><dt class="text-slate-500">Gap</dt><dd class="font-medium">{{ result.gapKt >= 0 ? '' : '−' }}{{ fmtNum(Math.abs(result.gapKt), 1) }} kt {{ result.gapKt >= 0 ? 'to buy' : 'earned' }}</dd></div>
      <div><dt class="text-slate-500">Expected bill</dt><dd class="font-medium" :class="result.billCr < 0 ? 'text-green-700' : ''">{{ fmtBill(result.billCr) }}</dd></div>
      <div><dt class="text-slate-500">Penalty case (2×)</dt><dd class="font-medium">{{ fmtBill(result.penaltyCr) }}</dd></div>
      <div><dt class="text-slate-500">Share of Nimbus bill</dt><dd class="font-medium">{{ fmtPct(result.share) }}</dd></div>
    </dl>

    <div class="space-y-3 border-t border-slate-100 pt-4 text-sm">
      <div>
        <h3 class="font-medium">Why exposed</h3>
        <p class="text-slate-600">
          {{ fmtPct(p.co2Kt / totalCo2Kt) }} of Nimbus CO2. Intensity {{ fmtIntensity(result.intensity) }} vs {{ fmtIntensity(median) }} median of notified {{ result.subSector === 'PPC' ? 'PPC cement' : 'grinding' }} plants.
          <span v-if="p.notes"> {{ p.notes }}.</span>
        </p>
      </div>
      <div v-if="peer">
        <h3 class="font-medium">Nearest real peer (same sub-sector, Gazette)</h3>
        <p class="text-slate-600">{{ peer.label }}: baseline {{ fmtIntensity(peer.baseline) }}, FY2026-27 target {{ fmtIntensity(peer.target) }}.</p>
      </div>
      <div v-if="CLINKER_DEPENDENCY[p.id]">
        <h3 class="font-medium">Clinker dependency</h3>
        <p class="text-slate-600">{{ CLINKER_DEPENDENCY[p.id] }}</p>
      </div>
      <div>
        <h3 class="font-medium">Levers the rules reward</h3>
        <p class="text-slate-600">CCTS does not count CO2 from biomass or waste-derived fuels, renewable power, captured carbon, or power exported out of the plant. More of these lowers the bill.</p>
      </div>
    </div>
  </section>
</template>
