<script setup lang="ts">
import { fmtBill, fmtPct } from '~/utils/format'

defineProps<{ selectedId: string }>()
defineEmits<{ select: [id: string] }>()
const { ranked } = useCarbon()
const max = computed(() => Math.max(...ranked.value.map((r) => r.billCr), 0.0001))
const width = (bill: number) => (bill <= 0 ? 0 : Math.max((bill / max.value) * 100, 1.5))
const colour = { red: 'bg-red-500', amber: 'bg-amber-400', green: 'bg-green-500' }
</script>

<template>
  <ul class="space-y-1">
    <li v-for="r in ranked" :key="r.plant.id">
      <button
        class="grid w-full grid-cols-[8rem_1fr_7rem] items-center gap-3 rounded-md px-2 py-1.5 text-left text-sm hover:bg-slate-50"
        :class="selectedId === r.plant.id ? 'bg-blue-50 ring-1 ring-blue-200' : ''"
        @click="$emit('select', r.plant.id)"
      >
        <span class="truncate font-medium" :title="`${r.plant.id} ${r.plant.town}`">{{ r.plant.id }} {{ r.plant.town }}</span>
        <span class="h-3 rounded bg-slate-100">
          <span class="block h-3 rounded" :class="colour[r.rag]" :style="{ width: width(r.billCr) + '%' }" />
        </span>
        <span class="text-right tabular-nums" :class="r.billCr < 0 ? 'text-green-700' : ''">
          {{ fmtBill(r.billCr) }} <span class="text-xs text-slate-500">{{ r.share > 0 ? fmtPct(r.share, 0) : '' }}</span>
        </span>
      </button>
    </li>
  </ul>
</template>
