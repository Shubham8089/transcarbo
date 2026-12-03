# TransCarbo

TransCarbo shows Nimbus Cement's transition-risk exposure: the rupee cost of carbon across its 9 plants, today and at projected 2040 carbon prices. v1 multiplies each plant's scope 1 CO2 by a carbon price, ranks plants by exposure, and lets the user stress-test the price assumption. Plant data is in `data/nimbus_cement_plants.csv`.

Physical climate risk (floods, heat, water stress, cyclones) is out of scope for v1 and planned for v2.

## Run

```
npm install
npm run dev      # http://localhost:3000
npm test         # engine and upload-validation tests (SPEC §8)
npm run build    # static site in .output/public (what Vercel serves)
```

Start with `SPEC.md`. Reference documents are in `docs/`; data is in `data/`.
