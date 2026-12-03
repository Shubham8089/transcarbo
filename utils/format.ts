const IN = 'en-IN'

export const fmtCr = (n: number) => `₹${Math.abs(n).toLocaleString(IN, { maximumFractionDigits: Math.abs(n) >= 100 ? 0 : 1 })} cr`
export const fmtBill = (n: number) => (n < 0 ? `Earns ${fmtCr(n)}` : fmtCr(n))
export const fmtNum = (n: number, digits = 0) => n.toLocaleString(IN, { maximumFractionDigits: digits })
export const fmtIntensity = (n: number) => n.toFixed(n < 0.1 ? 4 : 3)
export const fmtPct = (n: number, digits = 1) => `${(n * 100).toFixed(digits)}%`
export const fmtPrice = (n: number) => `₹${n.toLocaleString(IN)}`
