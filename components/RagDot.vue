<script setup lang="ts">
import type { Rag } from '~/utils/engine'

defineProps<{ rag: Rag }>()
const colour = { red: 'bg-red-500', amber: 'bg-amber-400', green: 'bg-green-500' }
</script>

<template>
  <span class="inline-block h-2.5 w-2.5 rounded-full" :class="colour[rag]" :title="rag" />
</template>
