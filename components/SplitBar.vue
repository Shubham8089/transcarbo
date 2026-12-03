<script setup lang="ts">
defineProps<{ title: string; segments: { label: string; share: number; colour: string; note: string }[] }>()
</script>

<template>
  <div>
    <p class="mb-2 text-sm font-medium">{{ title }}</p>
    <div class="flex h-3 overflow-hidden rounded bg-slate-100">
      <div v-for="s in segments" :key="s.label" :class="s.colour" :style="{ width: Math.max(s.share * 100, s.share > 0 ? 1 : 0) + '%' }" />
    </div>
    <ul class="mt-3 grid gap-2 text-sm sm:grid-cols-3">
      <li v-for="s in segments" :key="s.label" class="flex gap-2">
        <span class="mt-1.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full" :class="s.colour" />
        <span><span class="font-medium">{{ s.label }}</span><br><span class="text-slate-500">{{ s.note }}</span></span>
      </li>
    </ul>
  </div>
</template>
