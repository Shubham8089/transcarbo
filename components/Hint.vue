<script setup lang="ts">
// Plain-English tooltip on a jargon term.
defineProps<{ text: string; align?: 'left' | 'right' }>()
</script>

<template>
  <span class="group relative cursor-help border-b border-dotted border-slate-400">
    <slot />
    <span
      class="pointer-events-none absolute top-full z-10 mt-1 hidden w-56 rounded-md bg-slate-900 p-2 text-left text-xs font-normal normal-case leading-snug text-white shadow-lg group-hover:block print:hidden"
      :class="align === 'right' ? 'right-0' : 'left-0'"
    >{{ text }}</span>
  </span>
</template>
