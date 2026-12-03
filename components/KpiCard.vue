<script setup lang="ts">
defineProps<{ label: string; value: string; sub: string; hint?: string }>()
</script>

<template>
  <div class="rounded-lg border border-slate-200 p-4">
    <p class="text-sm text-slate-500"><Hint v-if="hint" :text="hint">{{ label }}</Hint><template v-else>{{ label }}</template></p>
    <p class="mt-1 text-2xl font-bold">{{ value }}</p>
    <p class="mt-1 text-xs text-slate-500">{{ sub }}</p>
  </div>
</template>
