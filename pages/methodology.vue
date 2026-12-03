<script setup lang="ts">
import { ASSUMPTION_ROWS } from '~/utils/assumptions'

const v2 = [
  ['Physical climate risk (floods, heat, water, cyclones)', 'Needs real hazard data and weighting we will not fake'],
  ['Purchased grid power and scope 3', 'Not in the data; v2 adds an electricity (MWh) column × CEA grid factor'],
  ['Abatement and decarbonisation what-ifs', 'Answers "what to do", a separate product step'],
  ['Cost reallocation between plants', 'Accounting judgment; v1 shows clinker links as text only'],
]
</script>

<template>
  <h1 class="text-lg font-semibold">Methodology</h1>

  <section class="space-y-2 rounded-lg border border-slate-200 p-5 text-sm">
    <h2 class="font-semibold">What this measures</h2>
    <p class="text-slate-600">
      Nimbus's carbon credit bill under India's Carbon Credit Trading Scheme (CCTS), today and in 2040. This is transition risk. Physical climate risk is planned for v2.
    </p>
  </section>

  <section class="space-y-2 rounded-lg border border-slate-200 p-5 text-sm">
    <h2 class="font-semibold">Rules applied (Gazette G.S.R. 739(E), 8 Oct 2025)</h2>
    <ul class="list-disc space-y-1 pl-5 text-slate-600">
      <li>Every listed plant has its own target in tonnes of CO2 per tonne of cement-equivalent product.</li>
      <li>A plant above its target buys credits for the gap: (intensity − target) × output (Rule 5(3)). A plant below earns credits (Rule 5(2)).</li>
      <li>If credits are not bought, the penalty is twice the average credit price (Rule 6).</li>
      <li>Plants are compared within their own sub-sector: integrated plants (PPC) and grinding units.</li>
      <li>The FY2025-26 targets cover only Sep 2025 to Mar 2026, so "today" uses FY2026-27, the first full compliance year.</li>
    </ul>
  </section>

  <section class="space-y-2 rounded-lg border border-slate-200 p-5 text-sm">
    <h2 class="font-semibold">Formula</h2>
    <pre class="overflow-x-auto rounded-md bg-slate-50 p-3 text-xs">
equivalent output (integrated) = cement + clinker shipped ÷ clinker-per-tonne-of-cement
equivalent output (grinding)   = cement
intensity = CO2 ÷ equivalent output
target    = official target if uploaded, else intensity × (1 − sub-sector cut)
2040 target = FY2026-27 target × (1 − 2%)^13
gap (t)   = (intensity − target) × equivalent output
bill (₹)  = gap × assumed credit price      penalty = 2 × bill</pre>
    <p class="text-slate-600">Shipped clinker is counted at the plant that makes it, so CO2 is never counted twice. A negative gap is shown as credits earned and reduces the company total.</p>
  </section>

  <section class="space-y-2 rounded-lg border border-slate-200 p-5 text-sm">
    <h2 class="font-semibold">Assumptions and constants</h2>
    <div class="overflow-x-auto">
      <table class="w-full">
        <thead class="text-left text-slate-500"><tr><th class="py-1">Item</th><th>Value</th><th>Basis</th><th>Label</th></tr></thead>
        <tbody>
          <tr v-for="a in ASSUMPTION_ROWS" :key="a.name" class="border-t border-slate-100 align-top">
            <td class="py-2 pr-3 font-medium">{{ a.name }}</td><td class="pr-3">{{ a.value }}</td><td class="pr-3 text-slate-600">{{ a.basis }}</td><td>{{ a.label }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="text-slate-600">
      <strong>Assumed</strong> means a number we chose and labelled. <strong>Official</strong> means a target uploaded from the government notice for that plant. Upload official targets on the Upload page to replace the assumed ones.
    </p>
  </section>

  <section class="space-y-2 rounded-lg border border-slate-200 p-5 text-sm">
    <h2 class="font-semibold">Data sources</h2>
    <ul class="list-disc space-y-1 pl-5 text-slate-600">
      <li>Nimbus plant data: FY2025-26 CO2, output, clinker and revenue (sample data supplied for this exercise).</li>
      <li>Map outline: "India boundaries" by the DataMeet India community (CC BY 4.0), simplified. For orientation only.</li>
      <li>Peer targets and baselines: Gazette of India, Extraordinary, G.S.R. 739(E), Table 2 (cement), 186 plants.</li>
      <li>Method: Bureau of Energy Efficiency, Detailed Procedure for Compliance Mechanism under the Indian Carbon Market.</li>
      <li>Where the two differ, the Gazette is followed.</li>
    </ul>
  </section>

  <section class="space-y-2 rounded-lg border border-slate-200 p-5 text-sm">
    <h2 class="font-semibold">Not in this version, and why</h2>
    <ul class="space-y-1 text-slate-600">
      <li v-for="[item, why] in v2" :key="item"><strong>{{ item }}:</strong> {{ why }}</li>
    </ul>
  </section>
</template>
