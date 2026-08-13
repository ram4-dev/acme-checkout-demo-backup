# acme-checkout-demo-backup

**Frozen backup** of the working Foreman checkout demo. Same code as [`acme-checkout-demo`](https://github.com/ram4-dev/acme-checkout-demo); use that repo for the live presentation and keep this one untouched as a reset point.

Checkout UI, **Report to Factory** intake, Linux-safe CI, and factory brain seed docs included.

## Presentation flow

1. Open **https://acme-checkout-demo-backup.vercel.app** (after deploy below).
2. Subtotal **$100**, coupon **SAVE20** → total **$120** (bug).
3. **Report to Factory** → plain user-voice GitHub issue + label `factory`.
4. Foreman reads factory brain → fix, tests, draft PR with **green CI**.

## CI note

Tests on `main` fail until the bug is fixed (assertion failures, not a broken runner). Foreman’s PR should pass `pnpm test` before you show it.

The test script uses `find` so globs work on GitHub Actions Linux (unlike `src/**/*.test.js`).

## Setup

```bash
pnpm install
pnpm test    # fails on main (bug)
pnpm dev     # UI only
vercel dev   # UI + Report API locally
```

### Deploy storefront

```bash
vercel link
vercel env add GITHUB_TOKEN production
vercel env add GITHUB_REPO production --value ram4-dev/acme-checkout-demo-backup-backup
vercel deploy --prod
```

### Point Foreman here

```env
FACTORY_REPO=ram4-dev/acme-checkout-demo-backup-backup
```

Redeploy the eve factory. GitHub App **compose-dude** needs access to this repo.

Factory brain: see [`FACTORY_BRAIN_SEED.md`](./FACTORY_BRAIN_SEED.md) (seed once per deployment target).
