<script setup lang="ts">
import { fmtIntensity } from '~/utils/format'

const props = defineProps<{ intensity: number; target: number; peer?: number; peerLabel?: string; targetTag: string }>()

// Dot plot on a zoomed axis: the differences are small, so the axis does not start at zero.
const values = computed(() => [props.intensity, props.target, ...(props.peer === undefined ? [] : [props.peer])])
const lo = computed(() => Math.min(...values.value) - 0.12 * (Math.max(...values.value) - Math.min(...values.value) || Math.max(...values.value) * 0.1))
const hi = computed(() => Math.max(...values.value) + 0.12 * (Math.max(...values.value) - Math.min(...values.value) || Math.max(...values.value) * 0.1))
const pos = (v: number) => `${((v - lo.value) / (hi.value - lo.value)) * 100}%`
const gap = computed(() => ({
  left: pos(Math.min(props.intensity, props.target)),
  width: `${(Math.abs(props.intensity - props.target) / (hi.value - lo.value)) * 100}%`,
}))
</script>

<template>
  <div>
    <div class="relative mx-2 my-5 h-6">
      <div class="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded bg-slate-200" />
      <div class="absolute top-1/2 h-1 -translate-y-1/2 rounded" :class="intensity > target ? 'bg-red-300' : 'bg-green-300'" :style="gap" />
      <div v-if="peer !== undefined" class="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-500 bg-white" :style="{ left: pos(peer) }" />
      <div class="absolute top-1/2 h-6 w-1 -translate-x-1/2 -translate-y-1/2 rounded bg-slate-900" :style="{ left: pos(target) }" />
      <div class="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600 ring-2 ring-white" :style="{ left: pos(intensity) }" />
    </div>
    <ul class="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-600">
      <li class="flex items-center gap-2"><span class="inline-block h-3 w-3 rounded-full bg-blue-600" />Nimbus today <b class="text-slate-900">{{ fmtIntensity(intensity) }}</b></li>
      <li class="flex items-center gap-2"><span class="inline-block h-3 w-1 rounded bg-slate-900" />Target ({{ targetTag }}) <b class="text-slate-900">{{ fmtIntensity(target) }}</b></li>
      <li v-if="peer !== undefined" class="flex items-center gap-2"><span class="inline-block h-3 w-3 rounded-full border-2 border-slate-500" />{{ peerLabel }} <b class="text-slate-900">{{ fmtIntensity(peer) }}</b></li>
    </ul>
  </div>
</template>
