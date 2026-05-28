# CoW Cookbook

Copy-paste recipes for embedding [CoW Swap](https://swap.cow.fi) into the surfaces devs actually ship today.

**Unofficial.** Built as a follow-up to a cold DM to the CoW founders. If they like it, great — if not, it still ships and other builders get something useful.

## What's inside

| Recipe | Status |
| --- | --- |
| Next.js Server Action (the universal one) | ✅ ready |
| Vercel AI SDK tool-call | ✅ ready |
| Farcaster Frame v2 / Mini App | ✅ ready |
| Telegram Mini App | ✅ ready |
| Safe{Wallet} App | ✅ ready |
| Hono + x402 endpoint | ✅ ready |
| Discord bot | ✅ ready |

Every recipe targets `@cowprotocol/cow-sdk` v6 / `@cowprotocol/sdk-trading` and the public CoW orderbook API. No custodial backend. No infra to operate.

## Run locally

```bash
pnpm install
pnpm dev
```

Open <http://localhost:3000>.

## Deploy

This is a static-friendly Next.js site. Push to GitHub and import on Vercel — no environment variables required for the cookbook itself. (Recipes themselves reference `BASE_RPC_URL` etc. for *your* implementation, not for the cookbook site.)

## Contributing

PRs welcome. The bar:

1. Real, runnable code — no pseudocode.
2. Real wallet flow — quote, sign, post, done.
3. No custodial backend — the user signs, period.

Each recipe lives in `app/recipes/_content/<slug>.tsx`. Register it in `lib/recipes.ts` and the route picks it up.

## Why

CoW's developer story is strong but spread across the SDK monorepo, the docs site, and a few example repos. Devs shipping today work in Server Actions, AI tool-calls, Frames, Telegram Mini Apps, Safe apps, Discord bots, and x402 endpoints. This site is a cookbook for that surface area.

If you're from CoW DAO and want to fork this into the official org — please do.
