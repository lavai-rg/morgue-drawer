---
inclusion: always
---

# Data rules

- Money is an integer in the smallest unit: cents for USD, rupiah for IDR. Format only at display time with `formatMoney`.
- `monthlyAmount`: weekly x 52 / 12, monthly x 1, yearly / 12, rounded. Annual = monthly x 12.
- `pulse`: 100 if used within 7 days, 0 if 90+ days or never used, linear in between. Suggest life support below 30.
- `savedPerYear`: sum of annual amounts for `deceased` subscriptions in the active currency only. Never mix currencies.
- Status transitions are defined only in `src/domain/status.ts`. Allowed set:
  - alive -> life_support, deceased
  - life_support -> deceased, resuscitated
  - resuscitated -> life_support, deceased
  - deceased -> zombie
  - zombie -> deceased
- Dates are ISO `YYYY-MM-DD` strings. Parse as UTC.
- All JSON from storage, import, or paste is untrusted: validate shape, size (max 1 MB), and types before use.
- `en.ts` and `id.ts` must have identical keys and identical `{placeholders}`.
