# Conventions

## Discount math

Do not inline percentage discount calculations in feature modules. Use `applyDiscount` from `src/lib/applyDiscount.js`.

## Tests

Run `pnpm test` before opening a PR. Add or extend regression tests for every user-reported checkout scenario.
