import sampleCsv from '../data/nimbus_cement_plants.csv?raw'
import { PRICE_2040, PRICE_TODAY } from '~/utils/assumptions'
import { parseCsv, validatePlants, type Plant } from '~/utils/data'
import { evaluateAll, totalBillCr, totalRevenueCr, type View } from '~/utils/engine'

const SAMPLE_NAME = 'Nimbus sample data'
const loadSample = () => validatePlants(parseCsv(sampleCsv).rows).plants

// Shared state for every page: dataset, selected view and the price for each view.
export function useCarbon() {
  const plants = useState<Plant[]>('plants', loadSample)
  const sourceName = useState('sourceName', () => SAMPLE_NAME)
  const view = useState<View>('view', () => 'today')
  const priceToday = useState('priceToday', () => PRICE_TODAY)
  const price2040 = useState('price2040', () => PRICE_2040)

  const price = computed({
    get: () => (view.value === 'today' ? priceToday.value : price2040.value),
    set: (v: number) => {
      if (view.value === 'today') priceToday.value = v
      else price2040.value = v
    },
  })
  const results = computed(() => evaluateAll(plants.value, view.value, price.value))
  const ranked = computed(() => [...results.value].sort((a, b) => b.billCr - a.billCr))
  const todayResults = computed(() => evaluateAll(plants.value, 'today', priceToday.value))
  const results2040 = computed(() => evaluateAll(plants.value, '2040', price2040.value))
  const todayBill = computed(() => totalBillCr(todayResults.value))
  const bill2040 = computed(() => totalBillCr(results2040.value))
  const revenue = computed(() => totalRevenueCr(plants.value))
  const totalCo2Kt = computed(() => plants.value.reduce((s, p) => s + p.co2Kt, 0))

  const setDataset = (next: Plant[], name: string) => {
    plants.value = next
    sourceName.value = name
  }
  const resetDataset = () => setDataset(loadSample(), SAMPLE_NAME)

  return { plants, sourceName, view, price, priceToday, price2040, results, ranked, todayResults, results2040, todayBill, bill2040, revenue, totalCo2Kt, setDataset, resetDataset }
}
