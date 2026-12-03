<script setup lang="ts">
const route = useRoute()
const { sourceName } = useCarbon()
const nav = [
  { to: '/', label: 'Overview' },
  { to: '/plants', label: 'Plants' },
  { to: '/report', label: 'Report' },
  { to: '/methodology', label: 'Methodology' },
  { to: '/upload', label: 'Upload data' },
]
const current = computed(() => nav.find((n) => n.to === (route.path.replace(/\/$/, '') || '/'))?.label ?? '')
</script>

<template>
  <div class="flex min-h-screen bg-white text-slate-900">
    <aside class="w-56 shrink-0 border-r border-slate-200 bg-slate-50 p-4 print:hidden">
      <div class="mb-6 text-lg font-bold text-blue-700">TransCarbo</div>
      <nav class="space-y-1">
        <NuxtLink
          v-for="n in nav"
          :key="n.to"
          :to="n.to"
          class="block rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
          active-class="!bg-white font-medium !text-slate-900 shadow-sm"
        >
          {{ n.label }}
        </NuxtLink>
      </nav>
    </aside>
    <div class="min-w-0 flex-1">
      <header class="flex items-center justify-between border-b border-slate-200 px-8 py-3 text-sm print:hidden">
        <div><span class="text-slate-500">TransCarbo / </span><span class="font-medium">{{ current }}</span></div>
        <span class="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600">{{ sourceName }}</span>
      </header>
      <main class="mx-auto max-w-6xl space-y-6 p-8 print:p-0"><NuxtPage /></main>
      <footer class="mx-auto max-w-6xl border-t border-slate-200 px-8 py-4 text-xs text-slate-500 print:px-0">
        Carbon credit prices and post-FY2026-27 targets are assumptions. Targets are assumed unless official ones are uploaded. Purchased grid power is not included.
        <NuxtLink to="/methodology" class="text-blue-700 underline print:hidden">Methodology</NuxtLink>
      </footer>
    </div>
  </div>
</template>

<style>
@media print {
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
</style>
