<script setup lang="ts">
import { fmtBill } from '~/utils/format'
import { INDIA_PATH, MAP_HEIGHT, MAP_WIDTH, project } from '~/utils/indiaMap'

const props = defineProps<{ selectedId: string }>()
defineEmits<{ select: [id: string] }>()
const { ranked } = useCarbon()
const colour = { red: '#ef4444', amber: '#fbbf24', green: '#22c55e' }

// Dot area follows the bill; the selected plant is drawn last so it sits on top.
const dots = computed(() => {
  const max = Math.max(...ranked.value.map((r) => r.billCr), 0.0001)
  return ranked.value
    .filter((r) => r.plant.lat !== undefined && r.plant.lon !== undefined)
    .map((r) => ({ r, ...project(r.plant.lat!, r.plant.lon!), radius: 8 + 18 * Math.sqrt(Math.max(r.billCr, 0) / max) }))
    .sort((a, b) => Number(a.r.plant.id === props.selectedId) - Number(b.r.plant.id === props.selectedId))
})
</script>

<template>
  <svg :viewBox="`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`" class="mx-auto w-full max-w-md" role="img" aria-label="Map of India with Nimbus plants">
    <path :d="INDIA_PATH" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1" stroke-linejoin="round" />
    <g
      v-for="d in dots"
      :key="d.r.plant.id"
      class="cursor-pointer outline-none"
      role="button"
      tabindex="0"
      :aria-label="`${d.r.plant.id} ${d.r.plant.town}`"
      @click="$emit('select', d.r.plant.id)"
      @keydown.enter="$emit('select', d.r.plant.id)"
    >
      <title>{{ d.r.plant.id }} {{ d.r.plant.town }}: {{ fmtBill(d.r.billCr) }}</title>
      <circle
        :cx="d.x"
        :cy="d.y"
        :r="d.radius"
        :fill="colour[d.r.rag]"
        fill-opacity="0.85"
        :stroke="d.r.plant.id === selectedId ? '#1d4ed8' : '#ffffff'"
        :stroke-width="d.r.plant.id === selectedId ? 4 : 2"
      />
      <text
        :x="d.x + d.radius + 5"
        :y="d.y + 5"
        font-size="16"
        :font-weight="d.r.plant.id === selectedId ? 700 : 500"
        fill="#0f172a"
        stroke="#ffffff"
        stroke-width="4"
        paint-order="stroke"
      >{{ d.r.plant.id === selectedId ? `${d.r.plant.id} ${d.r.plant.town}` : d.r.plant.id }}</text>
    </g>
  </svg>
</template>
