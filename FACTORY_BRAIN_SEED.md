# Factory brain seed (backup repo)

Frozen backup copy of the presentation demo. Foreman reads brain from Vercel Blob for `ram4-dev/acme-checkout-demo-backup` only if you point `FACTORY_REPO` here.

For the live demo, use **acme-checkout-demo**. Seed this repo only if you run a factory session against the backup.

## Seed content

```markdown
# acme-checkout-demo-backup

## Bug fixes and tests

When fixing a user-reported bug, fix the root cause, run `pnpm test`, and add or extend automated tests so CI catches the same failure if it regresses. The checkout SAVE20 scenario lives in `src/checkout.save20.test.js`; keep it green after a fix.

## Verification

CI runs full tests, a named **checkout SAVE20 regression** job, and `pnpm build`. A fix is not done until all checks pass on the PR branch.
```
