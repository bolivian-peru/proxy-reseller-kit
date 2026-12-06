<div align="center">

# proxy-reseller-kit

**Explicitly choose `pool`; do not rely on the SDK mobile-pool default.**
URL builders default to `mbl`; choose `peer` for the shared SDK network,
`peer` plus `ipType: 'residential'` for residential-only routing, or `any` only
when mixed pools are intended. A `qualityTier: 'safe'` PAK forces `mbl`.
Keep discovery and generated connections on the same chosen pool.
See [pool selection](./docs/USERNAME-DSL.md#choose-the-pool-explicitly) before copying examples.

**Release status:** exact binding reads, conditional release, durable operation lookup
and conditional resume below are candidates until the [release table](docs/SHARED-POOL-CONTRACT.md)
confirms deployment and package publication. Client code alone does not release
a provider contract.

**Open-source reseller toolkit for the Proxies.sx Pool Gateway.**
**Ship a branded mobile-proxy business in an afternoon — or embed mobile proxies into any app, in any language.**

[![npm: pool-sdk](https://img.shields.io/npm/v/@proxies-sx/pool-sdk?label=%40proxies-sx%2Fpool-sdk)](https://www.npmjs.com/package/@proxies-sx/pool-sdk)
[![npm: pool-portal-react](https://img.shields.io/npm/v/@proxies-sx/pool-portal-react?label=%40proxies-sx%2Fpool-portal-react)](https://www.npmjs.com/package/@proxies-sx/pool-portal-react)
[![CI](https://github.com/bolivian-peru/proxy-reseller-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/bolivian-peru/proxy-reseller-kit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node ≥ 20](https://img.shields.io/badge/node-%E2%89%A520-brightgreen.svg)](https://nodejs.org)

[**Skill (AI agents)**](#for-ai-agents-and-code-builders) · [**Pick a path**](#pick-an-integration-path) · [**Quickstart**](#quickstart) · [**Architecture**](#architecture) · [**Deploy**](#deploy) · [**📖 Wiki**](https://github.com/bolivian-peru/proxy-reseller-kit/wiki)

</div>

---

## 📚 In-repo reference

| Doc | What it answers |
|---|---|
| [`docs/RESELLER-INTEGRATION-QUESTIONNAIRE.md`](./docs/RESELLER-INTEGRATION-QUESTIONNAIRE.md) | Engineering audit prompt for your AI agent plus the integration questionnaire to send back (anti-detection, DNS, sessions, errors) |
| **[`docs/POOL-PROXY-WORKSPACE.md`](./docs/POOL-PROXY-WORKSPACE.md)** | Build the shared-pool customer page in your own style: live country/tier selection, targeting, saved settings, actual protocol tests and scoped sessions. |
| **[`docs/USERNAME-DSL.md`](./docs/USERNAME-DSL.md)** | **The complete proxy-username grammar — all 15 tokens, hard vs soft, and what each does when nothing matches.** Start here for anything routing-related. |
| [`docs/RESERVED-IPS.md`](./docs/RESERVED-IPS.md) | Exclusively leased devices: lifecycle, what happens when a leased device goes offline, how to resell it |
| [`docs/PRIVATE-POOL.md`](./docs/PRIVATE-POOL.md) | Scoped credentials and Reserved IPs as a premium tier |
| [`docs/PRIVATE-POOL-BUILD.md`](./docs/PRIVATE-POOL-BUILD.md) | **Re-create the Private Pool page + system in your own app** — build guide, and exactly which guarantees the gateway enforces vs. which are yours to honour |
| [`docs/MIGRATION-DSL-COMPLETENESS.md`](./docs/MIGRATION-DSL-COMPLETENESS.md) | Upgrading an existing integration + every documentation correction |
| [`docs/TWO-SIDED-DASHBOARD.md`](./docs/TWO-SIDED-DASHBOARD.md) | Admin-side vs customer-side architecture |
| [`docs/X402-RESELLER-INTEGRATION.md`](./docs/X402-RESELLER-INTEGRATION.md) | Accept USDC from AI agents |

---

## 📖 Wiki — operational and conceptual docs

Long-form docs that don't belong inline with code live in the **[wiki](https://github.com/bolivian-peru/proxy-reseller-kit/wiki)**:

- [Getting Started](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/Getting-Started) — full onboarding from zero
- [Integration Paths](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/Integration-Paths) — A/B/C/D decision tree
- [Sticky Sessions and Rotation](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/Sticky-Sessions-and-Rotation) ⭐ — what "sticky" actually guarantees on mobile carriers
- [Pak Key Lifecycle](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/Pak-Key-Lifecycle) — mint, top-up, rotate, revoke
- [Private Pool](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/Private-Pool) — scoped credentials and Reserved IPs (balance-funded instantly, or activated against a GB purchase)
- [x402 and Wallet Setup](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/x402-and-Wallet-Setup) — accept USDC from AI agents
- [Troubleshooting](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/Troubleshooting) — flat error catalog
- [Glossary](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/Glossary) — every term defined

---

## For AI agents and code builders

If you're an AI assistant (Claude / Cursor / Copilot / etc.) or any tool integrating this into a user's app, **read [`SKILL.md`](./SKILL.md) first**. It contains:

- Decision tree for picking the right integration path (4 paths)
- Per-language code patterns (TypeScript, PHP, Python, Go, Ruby + curl)
- The proxy URL token DSL grammar
- Security non-negotiables for production
- A smoke-test checklist to verify the integration before reporting "done"

`SKILL.md` follows the [Anthropic skill format](https://github.com/anthropics/skills) and is designed to load into any AI coding tool's context.

For human-readable depth: [`packages/sdk/README.md`](./packages/sdk/README.md), [`packages/react/README.md`](./packages/react/README.md), [`apps/starter/README.md`](./apps/starter/README.md).

---

## Why

Traditional proxy resale means buying modem hardware, juggling SIM plans, running a farm, and wiring in a developer. Every price hike from your supplier eats your margin.

The [Proxies.sx Pool Gateway](https://client.proxies.sx/pool-proxy) takes care of the infrastructure — you get a single endpoint (`gw.proxies.sx:7000`), wholesale pricing with volume tiers, and a per-customer sub-key system (`pak_*` by default, or [your own prefix](docs/WHITE-LABEL.md#custom-key-prefix)). Live pricing: see [client.proxies.sx](https://client.proxies.sx) or [api.proxies.sx/v1/pricing](https://api.proxies.sx/v1/pricing).

### Pricing at a glance

One balance covers every country. The price per GB depends on the exit country's tier:

| Tier | List price per GB | With the 40% volume discount (single order of 250 GB+) | Example countries |
| --- | --- | --- | --- |
| Standard | $0.75 | $0.45 | Mexico, Argentina, Türkiye, Brazil, Ecuador |
| Plus | $1.50 | $0.90 | Portugal, Spain, Italy, Romania, Chile |
| Premium | $4.00 | $2.40 | United States, Poland, Canada, Netherlands, United Kingdom, Germany, France, Georgia |

- Balance is bought at $4/GB; a Plus country uses it 2.67x slower and a Standard country 5.33x slower, which is how the lower prices apply.
- Volume discounts per single order: -10% from 25 GB, -20% from 50 GB, -30% from 100 GB, -40% from 250 GB. They follow the size of one purchase, not a monthly total.
- Resellers prepaying 1 TB or more get volume pricing from $0.50/GB on the peer pool, by quote (contact us with countries and monthly volume). Carrier-modem traffic stays on the list tiers; dedicated modems are priced per day/week/month.
- Pool keys can count their cap in balance GB (`capMode: 'balance'`), burnt at the rate your own account pays: one key, any country, and you sell one GB at your own price.
- Reseller accounts opened from 16 November 2026 pay one rate in every country (each GB of traffic burns 1 GB of balance wherever it exits), so for them `capMode: 'balance'` counts the same as `'raw'`. Reseller accounts opened earlier keep the tier table above unless we change it for the account; the per-key usage split shows which applies (a flat account's traffic is all tier 1). See the [workspace guide](docs/POOL-PROXY-WORKSPACE.md#raw-allowance-weighted-account-balance-and-your-retail-price).
- Mail: the gateway refuses mail ports. A pool key can be allowed to reach ports 465 and 587 (authenticated submission through the customer's own mailbox provider) once mail ports are enabled for your reseller account by Proxies.sx (not automatic): set `unlockedPorts` per key. Carrier-modem routes only, bounded connections, off by default, port 25 never, and you answer for what your customer sends. See [SKILL.md](SKILL.md#mail-ports-465--587--off-by-default-per-key).
- GB never expire. The live tiers, their full country lists and the discounts are always in [`GET /v1/gateway/pool/stock`](https://api.proxies.sx/v1/gateway/pool/stock) → `pricing`; render that response instead of hardcoding this table.

Public list prices and single-purchase volume discounts are published in the live stock response. Negotiated reseller wholesale terms are separate. Keep raw customer key caps, country-weighted reseller balance consumption and your own retail prices distinct; see the [pricing explanation](docs/POOL-PROXY-WORKSPACE.md#raw-allowance-weighted-account-balance-and-your-retail-price).

This repo takes care of the **software** — SDK, drop-in React component, full Next.js storefront, and a language-agnostic REST API. Zero paid dependencies beyond what you choose (SMTP provider, hosting).

---

## Two device networks, one gateway

The same gateway endpoint (`gw.proxies.sx:7000` HTTP / `:7001` SOCKS5) routes through either of two device networks — your customer chooses by a token in their proxy username. The credentials and DSL support both pools. Country-tier balance burn and public list pricing come from the live stock response; a customer key cap still counts raw traffic.

| Token | Network | Countries | Best for |
|---|---|---|---|
| **`-peer-`** | SDK network with mixed reported IP classes; not residential-only. | Read live peer stock | Shared network access with explicit class/location filters where supported. |
| **`-mbl-`** | Shared carrier-modem pool; no exclusive reservation from this token. | Read live modem stock | Explicit modem routing. Availability and network behaviour still vary. |
| **`-any-`** / **`-best-`** | No pool filter — the selector picks on health and load across both. | union of the two | "Just give me a working IP." |

> **`ge` is Georgia; `de` is Germany.** Check the selected pool's fresh stock. Never assume a country is available or switch pools silently.

Example proxy URLs (same `pak_` everywhere — only the token changes):

```bash
# Peer — the flagship network
curl -x http://psx_xxx-peer-us:pak_xxx@gw.proxies.sx:7000 https://api.ipify.org

# Carrier modems — the supportive tier
curl -x http://psx_xxx-mbl-us:pak_xxx@gw.proxies.sx:7000 https://api.ipify.org

# Auto-pick across both
curl -x http://psx_xxx-any-us:pak_xxx@gw.proxies.sx:7000 https://api.ipify.org
```

**Per-pool country stock differs.** A country can have modems but no peers, or the reverse. Filter your country picker by the selected pool — `<PoolStockGrid>` and `<PoolSessionSpawner>` model this; live counts (never IPs) come from `GET /v1/gateway/pool/availability`.

The reseller kit exposes the pool toggle in `<PoolSessionSpawner>`; `<PoolPortal>` accepts a `pool` prop, while `<PoolDocsPanel>` has a fixed `mbl` curl example; if you build your own UI, include the token when constructing the username via `buildProxyUrl` / `buildProxyString` (see `@proxies-sx/pool-sdk`).

**Which pool for sticky-IP workflows?** Sticky pins the **device**, not the IP — mobile carriers re-NAT egress IPs even on a held modem (the gateway weights IP-stability when selecting, but the carrier has the final say). For workflows needing a held IP (cf_clearance, banking, mTLS bound to source IP): use `-peer-` with `-rot-sticky`, add the `strict` flag for a hard stability floor, or lease a **[Reserved IP](./docs/RESERVED-IPS.md)** for an exclusively held device. Full token semantics: **[`docs/USERNAME-DSL.md`](./docs/USERNAME-DSL.md)**. Layer-1-vs-Layer-2 explanation: [Sticky Sessions and Rotation](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/Sticky-Sessions-and-Rotation).

**Reliability — auto-failover is built in (nothing for you or your customers to handle).** The gateway runs connect-phase auto-failover: if the modem it selects has dropped, that modem is demoted from the pool and a healthy one is retried *before any response is returned* — this is what prevents the occasional `503 / temporarily unavailable`. Your customer controls how wide the replacement may be with the `-failover-` token (`samecountry` default, `samecarrier`, `samenode`, `any`, or `strict` to disable substitution and fail clean). SOCKS5 (`:7001`) additionally falls back to a modem's HTTP CONNECT path (`:7000`) if its SOCKS service is briefly down, so **both ports are equally reliable** — pick whichever your customer's tooling prefers.

**Refusals and retries (gateway `949b4484d`, 13 November 2026).**

- Every HTTP refusal on `:7000`, including the 407 auth refusals (`E_AUTH_REQUIRED`, `E_AUTH_INVALID`, `E_BALANCE_EXHAUSTED`, `E_CAP_EXCEEDED`), carries the stable code in the `X-Proxies-Error-Code` header and the body `CODE: message (req: uuid)`. Branch on the header. SOCKS5 has no headers: it returns a SOCKS reply code, and balance or cap refusals fail SOCKS auth. Full table: [error codes](./docs/USERNAME-DSL.md#error-codes-you-will-see).
- Back off on refusals and honour `Retry-After` (30 s on `E_NO_STOCK_COUNTRY`). After 10 identical refusals of one credential in a minute for no stock, balance exhausted or key cap, the gateway answers that refusal immediately for a few seconds without re-checking, so a tight retry loop learns nothing. Fix the cause (top up, raise the cap, choose another country or pool), then retry.
- `-rot-ondemand` with a `-sid-` now gives a different endpoint on every new connection, on `peer` and `mbl`, whenever another one matches. `-rot-sticky` keeps its binding as before.

**Since then (gateway `fc3a1db05`, 26 November, through `ca2c21543`, live since 4 December 2026).**

- Two new refusal codes, both 502 with a `Retry-After` that starts at 30 s: `E_LEASE_ENDED` (the Reserved IP a `-pin-lease-` names is released or ended; this used to be `E_NO_STOCK_COUNTRY`) and `E_SESSION_EXIT_GONE` (a `-failover-strict` or `-failover-samenode` session whose device is offline or off sale; a new `-sid-` gets another device). White-label names: `reservation_ended`, `session_exit_gone`.
- Either port serves either protocol: the first byte decides, so an HTTP request on `:7001` or a SOCKS5 handshake on `:7000` is served. `E_WRONG_PORT` remains only for other protocols on `:7000`, such as SOCKS4; `:7001` closes those without a code.
- Per-account defaults are 2,000 concurrent connections and 5,000 sessions. One credential may hold 32 of its own connections on one modem through a held session or a pin; past that, `429 E_RATE_LIMITED_CONN` asks for more `-sid-` values (a rotating session moves to another modem instead).
- Exits rated low on IP reputation (block lists, hosting ranges) were taken off sale on 13 November 2026. Stock counts show only what is on sale.

---

## Private Pool - scoped credentials and Reserved IPs

The shared pool is first-come, first-served. A **Private Pool** is a named slice of
the same gateway (`gw.proxies.sx:7000` HTTP / `:7001` SOCKS5) with its own `pak_`,
its own country list and its own usage series, routed as `-mbl-` (carrier modems) or
`-peer-` (peer network). Same username DSL (`-sid-`, `-rot-`, `-city-`, `-state-`,
`-carrier-`), just scoped to the pool - switching the pool token is the whole
integration. A pool's devices are shared; the exclusive part is a **Reserved IP**, one
device held for one customer.

Traffic pricing is identical to the shared pool: the country-tier prices above ($0.75 / $1.50 / $4.00 per GB) with the standard volume
tiers (-10% from 25 GB, -20% from 50 GB, -30% from 100 GB, -40% from 250 GB). **The
tier comes from the size of a single order, not a monthly total** — 25 orders of
10 GB earn 0%; one order of 250 GB earns 40%. Billed only as used from the same GB
balance that covers both pools ([full table](./docs/PRIVATE-POOL.md#pricing)). **There
is no reservation fee**, Reserved IPs included. A pool funded from your existing
account GB is built instantly at
[client.proxies.sx/private-pool](https://client.proxies.sx/private-pool); a
purchase-funded pool is filed as a request and activated against a paid GB purchase.
A whole dedicated modem with unlimited traffic is a different product, a Private modem
([client.proxies.sx/private-modems](https://client.proxies.sx/private-modems)).

**Programmatic quality tier (v0.9.0+).** For a modem-only product you can
self-provision without a Private Pool, mint a `pak_` key with
`qualityTier: 'safe'` — the gateway then routes that key across our
carrier modems only (rewriting any `-peer-`/`-any-` request back to `-mbl-`).
Pair it with the `<PrivatePoolPanel>` React component to ship a branded Private
Pool dashboard in one drop-in. See
[`@proxies-sx/pool-sdk`](./packages/sdk/README.md#private-pool--quality-tier-v090)
and [`@proxies-sx/pool-portal-react`](./packages/react/README.md). Devices held for
one customer come from Reserved IPs on a Private Pool, below.

| | `-mbl-` private | `-peer-` private |
|---|---|---|
| What the credential selects | Carrier 4G/5G modems | Devices on the peer network |
| Coverage | Check `pools.mbl` for current carrier-modem stock | [Current peer country stock](https://api.proxies.sx/v1/gateway/pool/stock) in `pools.peer` |
| IP behavior | Most stable; `-sid-` + `-rot-sticky` pins the modem (the carrier may still re-issue the IP) | IPs rotate naturally on the carrier - a feature for rotation use-cases |
| Best for | Held sessions, consistent throughput | Wide coverage, high-volume rotating workloads |
| Exclusive | Per device, through Reserved IPs | Per device, through Reserved IPs |

**Reserved IPs** hold one specific device for one customer, and the credential
(`-pin-lease-<id>`) keeps pointing at it across rotations; N leases are N different
devices. A lease can also be rotated to a different device on demand. **A leased
device that goes offline is never replaced with shared stock:** the line is refused,
and after a few minutes the lease moves to a fresh device in the same scope unless it
was acquired with `failover: 'strict'`, which waits for the original device.
Full guide: [`docs/RESERVED-IPS.md`](./docs/RESERVED-IPS.md).

For resellers, Private Pool is the natural **premium / enterprise tier**: run Reserved
IPs from a pool on your own account, and surface a "request a quote" / "contact us"
flow for large or unusual requests - a good fit for customers who outgrow the shared
pool or need held devices in specific countries. Proxies.sx also builds
custom data-collection software, scrapers, and automation pipelines on top of a
private pool as customers scale. As everywhere on the platform, exit IPs are never
listed - availability is reported as device counts per country only. Details:
[`docs/PRIVATE-POOL.md`](./docs/PRIVATE-POOL.md) and the
[wiki](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/Private-Pool).

---

## Two-sided dashboard pattern (recommended for SaaS resellers)

Most production resellers ship **TWO dashboards**, not one:

- **Reseller Admin Panel** (e.g. `admin.brand.com`) — for your operators/staff. Manage tariffs, customers, top-ups, custom per-customer rates, audit logs. Built on your existing admin framework. Doesn't use the React components below.
- **Customer Dashboard** (e.g. `dashboard.brand.com`) — for your end-customers. They see their own pak_ key, spawn proxy URLs, manage own sessions, top up. Built with `@proxies-sx/pool-portal-react`'s drop-in components.

Both share a **single backend layer** with one `ProxiesClient` instance (server-side, holds your `psx_` API key). Admin routes call SDK methods directly; customer routes go through `createPoolApiHandlers()`, which scopes `/me` and `/regenerate` to the caller via `getUserKeyId`.

> **Multi-tenant requirement:** resolve ownership with `getUserKeyId` and pass the stored `pakId` on every session request. SDK scoping introduced in 0.6.0 does not by itself establish provider authorization or PAK-isolated bindings. Verify the [provider release table](docs/SHARED-POOL-CONTRACT.md), preserve truncated/unknown observations, and use generation-conditioned release when that contract is deployed. Do not expose the unscoped 0.5.x routes to customers.

Why two: different audiences, different authz domains, different scale concerns, **catastrophically different failure modes** if you mix them (admin bug = regression; customer bug exposing other customers = P0 data leak).

**Full pattern with concrete examples and a production reference architecture: [`docs/TWO-SIDED-DASHBOARD.md`](./docs/TWO-SIDED-DASHBOARD.md).**

---

## Starter payment-delivery gate

`apps/starter` delivers a paid checkout through a recoverable journal on its
`purchases` table. The webhook records the purchase as pending, stores the
provider `Idempotency-Key` (`mint_<session id>` or `topup_<session id>`) before
it calls the provider, and marks the purchase delivered only after the provider
confirmed the mint or top-up. Until then it answers Stripe with 500, so Stripe
retries. A retry reads the operation stored under the same key before it sends
anything, so one payment is delivered once. Only a session with
`payment_status: 'paid'` is delivered. After a top-up the webhook resumes a key
whose only hold is `cap`; a key disabled for any other reason stays disabled.

Verify these limits against your own deployment before taking live payments:

- Recovery runs on Stripe retries only. There is no background worker. Stripe
  retries a failed webhook for a limited time (up to three days in live mode at
  the time of writing). A purchase that is still pending after that needs a
  manual look: `SELECT * FROM purchases WHERE delivery_state = 'pending'`.
- Refund and dispute events are not handled, and the amount paid is not compared
  with the tier price.
- Purchases recorded before the journal existed are treated as delivered. They
  are not reconciled or sent again.
- The tests use fakes for Stripe and the provider and a real PostgreSQL for the
  journal. Nothing here was exercised against live Stripe or the live provider.

Remaining work is tracked in
[issue #4](https://github.com/bolivian-peru/proxy-reseller-kit/issues/4).
Custom integrations do not use this starter and must be
assessed against their own code and deployment.

## Pick an integration path

Match your stack to a path. The integration differs significantly between them — don't mix.

| If you... | Use | Effort |
|---|---|---|
| Want a **branded reseller storefront**, starting fresh | **PATH A** — Clone [`apps/starter/`](./apps/starter) (Next.js + Auth.js + Stripe + Postgres) | ~10 min |
| Already have a **React/Next.js app** and want a drop-in dashboard | **PATH B** — `<PoolPortal />` component | ~15 min |
| Have a **non-React JS app** (Express, Fastify, Hono, Vue+API, plain Node, Bun, Deno, Workers) | **PATH C** — SDK only | ~10 min |
| Backend is **PHP / Python / Go / Ruby / Rust / Elixir** (anything not JS) | **PATH D** — REST API directly | ~5 min |

Full decision tree + step-by-step for each path lives in [`SKILL.md`](./SKILL.md).

---

## Packages

```
proxy-reseller-kit/
├── packages/
│   ├── sdk/         → @proxies-sx/pool-sdk           Typed API client (npm)
│   └── react/       → @proxies-sx/pool-portal-react  Drop-in UI + server handlers (npm)
├── apps/
│   └── starter/     → Full Next.js storefront template
├── SKILL.md         → AI-agent integration guide (Anthropic skill format)
└── CLAUDE.md        → Repo invariants for agents working ON the SDK code
```

| Package | npm | What it's for |
|---------|-----|---------------|
| [`@proxies-sx/pool-sdk`](./packages/sdk) | [![npm](https://img.shields.io/npm/v/@proxies-sx/pool-sdk)](https://www.npmjs.com/package/@proxies-sx/pool-sdk) | Mint Pool Access Keys, build proxy URLs, fetch usage. Zero runtime deps. Works in Node, Bun, Deno, Edge Workers. |
| [`@proxies-sx/pool-portal-react`](./packages/react) | [![npm](https://img.shields.io/npm/v/@proxies-sx/pool-portal-react)](https://www.npmjs.com/package/@proxies-sx/pool-portal-react) | `<PoolPortal />` component + headless hooks + `createPoolApiHandlers()` Next.js route factory. |
| [`apps/starter`](./apps/starter) | (template) | Complete Next.js App Router storefront — landing, pricing, magic-link login, Stripe checkout, self-hosted Postgres. Under 1,000 LOC including comments. |

Non-JS users: skip the npm packages and call the REST API directly. See [`SKILL.md` — PATH D](./SKILL.md#path-d--direct-rest-api-php--python--go--ruby--any-language).

---

## Show your customers HOW to use their pak (recommended)

Customers who receive a `pak_` but don't know how to assemble the proxy string
407 once and give up. **Conversion problem #1.**

The shape they need — get this wrong and nothing authenticates:

```
http://psx_YOUR_RESELLER_USERNAME-peer-us:pak_CUSTOMER_KEY@gw.proxies.sx:7000
       └──────────── username: account + routing tokens ────┘ └─ password ─┘
```

**The `pak_` goes in the password field.** The gateway resolves the account from
the *username* only (`proxyUsername`, then `psx_<userId>`, then e-mail) — there
is no code path that resolves a `pak_…` username, so a `pak_xxx-mbl-us`
username fails auth. `buildProxyUrl(proxyUsername, pakKey, opts)` builds this
correctly for you; full grammar in
[`docs/USERNAME-DSL.md`](./docs/USERNAME-DSL.md).

Three ways to get it in front of customers (pick one or stack them):

**1. Build the string with the SDK** — the only path that cannot get the
username/password split wrong:

```ts
import { buildProxyUrl } from '@proxies-sx/pool-sdk';

const url = buildProxyUrl(process.env.PROXIES_SX_USERNAME!, pak.key, {
  pool: 'peer',
  country: 'us',
});
// → http://psx_acme-peer-us:pak_xxx@gw.proxies.sx:7000
```

Show that string verbatim, with a copy button, next to wherever you display the
pak. Whatever else you build, **verify the result routes before shipping it**:

```bash
curl -x "http://<username>:<pak>@gw.proxies.sx:7000" https://api.ipify.org
```

**2. For modem onboarding, drop in `<PakQuickstart>`** — this component hardcodes
`mbl` and has no pool-selection prop. For peers use the SDK above or an
explicitly configured `<PoolPortal pool="peer" ... />` / `<PoolSessionSpawner defaultPool="peer" ... />`.
The quickstart renders a card with curl, country picker, sticky toggle, copy buttons, and SOCKS5 / Python / Node /
Playwright snippets:

```tsx
import { PakQuickstart } from '@proxies-sx/pool-portal-react';
import '@proxies-sx/pool-portal-react/styles.css';

<PakQuickstart
  proxyUsername={process.env.NEXT_PUBLIC_PROXIES_SX_USERNAME!}  // REQUIRED — your psx_ reseller username
  pak={pak.key}                                                 // the customer's pak_ → rendered as the PASSWORD
  capGB={pak.trafficCapGB}
  usedGB={pak.trafficUsedMB / 1024}
/>
```

`proxyUsername` is required, and it is the whole reason this component is safe
to hand a customer: it renders `psx_<you>-<pool>-<cc>` in the username field and
your customer's `pak_` in the password field, matching what `buildProxyUrl`
produces. Pass your **reseller `proxyUsername`** (`psx_…`, shown in the
`client.proxies.sx` dashboard) — never the `psx_` **API key**, which is a
different secret and must stay server-side.

**3. Email it on mint** — send the credentials plus a working one-liner. Even a
single line converts far better than no email:

> *"Here's your key. Use it like this:
> `curl -x http://psx_YOURRESELLER-peer-us:pak_xxx@gw.proxies.sx:7000 https://api.ipify.org`"*

Generate that line with `buildProxyUrl` rather than string-concatenating it in
your mailer, so the email and the dashboard can never disagree.

---

## Accept USDC from AI agents (x402)

If your customers include autonomous AI agents — Claude, GPT, browser-using
agents, scrapers run by other agents — you can sell them proxies the way
the rest of the agent economy already pays for things: **HTTP 402 + USDC**.

The flow is the same one [agents.proxies.sx](https://agents.proxies.sx) uses today:

1. Agent calls your endpoint with no payment.
2. You return `402 Payment Required` with your USDC wallet + price.
3. Agent pays on-chain (Base ~2s, Solana ~400ms) and retries with the tx hash.
4. You verify via the **public Coinbase facilitator** (no node needed, no
   chain infra), mint a `pak_` capped at exactly what they paid for, return it.

That's ~80 lines of route handler — full drop-in (Next.js App Router),
economics, and security model in **[`docs/X402-RESELLER-INTEGRATION.md`](./docs/X402-RESELLER-INTEGRATION.md)**.

You keep the margin between what you charge the agent (USDC) and what
the platform charges you (the country-tier price, $0.75 to $4 per GB; see [Pricing at a glance](#pricing-at-a-glance)) — same wholesale economics as your
Stripe storefront, on a different rail.

---

## Quickstart

> **📦 Install the latest — plain `npm install` gets it.** Installing the React
> package pulls the SDK automatically:
> ```bash
> # Full kit (React components + SDK):
> npm i @proxies-sx/pool-portal-react
> # SDK only:
> npm i @proxies-sx/pool-sdk
> ```
> Check what you actually got with `npm view @proxies-sx/pool-sdk version`; the
> authoritative per-release history is each package's `CHANGELOG.md`.
>
> Highlights since 0.5.x: per-customer session scoping (`sessions.list({ pakId })`),
> corrected `hard` semantics (`hard` pins like sticky, **not** "new IP per request"),
> carrier/ASN/IP-class targeting (`asn` / `isp` / `ipType` + `pool.getCarrierStock()` —
> now scopeable to **all countries at once** and to the `mbl`/`all` pools, so you can
> build a full mobile-vs-residential carrier picker in one call:
> [Carrier / ASN / mobile-vs-residential discovery](./packages/sdk/README.md#carrier--asn--mobile-vs-residential-discovery)),
> client-side `sid` validation in `buildProxyUrl`, the `strict` sticky flag and
> `pin.type: 'lease'` for Reserved IPs, plus the `<PakQuickstart>`,
> `<PrivatePoolPanel>` and `usePoolCarrierStock` React additions.
> Upgrading an existing integration:
> [`docs/MIGRATION-DSL-COMPLETENESS.md`](./docs/MIGRATION-DSL-COMPLETENESS.md).

### Deploy a full storefront in 10 minutes

```bash
git clone https://github.com/bolivian-peru/proxy-reseller-kit.git my-shop
cd my-shop/apps/starter
cp .env.example .env         # fill in PROXIES_SX_*, STRIPE_*, AUTH_SECRET
pnpm install
docker compose up -d db      # starts Postgres on :5432
pnpm db:migrate               # creates all tables
pnpm dev                      # → http://localhost:3000
```

In another terminal:
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Visit `http://localhost:3000`, click **Sign in** (the magic link prints to the server console in dev — no SMTP needed), click **Buy**, pay with test card `4242 4242 4242 4242`. The webhook mints your `pak_` key and the dashboard shows your live proxy URL. If the mint fails, the webhook answers 500 and the next Stripe retry completes it.

### Embed the dashboard in an existing app

```bash
npm install @proxies-sx/pool-portal-react @proxies-sx/pool-sdk
```

```tsx
import { PoolPortal } from '@proxies-sx/pool-portal-react';
import '@proxies-sx/pool-portal-react/styles.css';

<PoolPortal pool="mbl" apiRoute="/api/pool" branding={{ name: 'AcmeProxies' }} />
```

Plus one API route (`app/api/pool/[...path]/route.ts`) — see the [React package README](./packages/react/README.md).

### Just the SDK

```bash
npm install @proxies-sx/pool-sdk
```

```ts
import { ProxiesClient } from '@proxies-sx/pool-sdk';

const proxies = new ProxiesClient({
  apiKey: process.env.PROXIES_SX_API_KEY!,
  proxyUsername: process.env.PROXIES_SX_USERNAME!,
});

// Optional: ship a 60-day "use it or lose it" credit
const key = await proxies.poolKeys.create({
  label: 'alice',
  trafficCapGB: 10,
  expiresAt: new Date(Date.now() + 60 * 86_400_000).toISOString(),
});
const url = proxies.buildProxyUrl(key.key, { pool: 'peer', country: 'us', rotation: 'sticky' });
```

Details: [SDK README](./packages/sdk/README.md). Time-bounded credits via `expiresAt` are documented in [SKILL.md](./SKILL.md#path-c--just-the-sdk-any-jsts-server).

### Not on JavaScript? You can still integrate

The SDK is a small wrapper around a public REST API. **Any language with an HTTP client works** — PHP, Python, Ruby, Go, Rust, Elixir, even bash + curl.

```bash
# Mint a pak_ key for a customer (with optional 60-day expiry)
curl -X POST https://api.proxies.sx/v1/reseller/pool-keys \
  -H "X-API-Key: psx_YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "label": "customer:alice",
    "trafficCapGB": 10,
    "expiresAt": "2027-03-01T00:00:00Z"
  }'

# → { "id": "...", "key": "pak_...", "trafficCapGB": 10,
#     "expiresAt": "2027-03-01T00:00:00.000Z", "isExpired": false, ... }
```

The proxy URL is just plain HTTP Basic auth — works with any HTTP/SOCKS5 client in any language:

```
http://psx_RESELLER-mbl-us-sid-alice_session1-rot-sticky:pak_CUSTOMER_KEY@gw.proxies.sx:7000
```

Endpoints (`X-API-Key` auth, [`psx_` keys minted at client.proxies.sx/account](https://client.proxies.sx/account)):

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/v1/reseller/pool-keys` | Mint key. `trafficCapGB` is a whole number from 1 to 1,000 (ask us to raise the ceiling) and is required unless the account is a partner account; `expiresAt`, if set, must be in the future. Accepts `Idempotency-Key` header (8-128 characters `A-Z a-z 0-9 _ -`) |
| `GET` | `/v1/reseller/pool-keys` | List keys + usage |
| `GET` | `/v1/reseller/pool-keys/:id` | Fetch single key (v0.3.0+) |
| `PATCH` | `/v1/reseller/pool-keys/:id` | Update label / cap / enabled / expiresAt / qualityTier / capMode / allowedCountries / allowedTiers / unlockedPorts |
| `GET` | `/v1/reseller/pool-keys/mail-ports` | Mail ports (465, 587) your account may unlock on keys (`[]` when not enabled), the rules, the limits per key and each mail key's figures |
| `GET` | `/v1/reseller/pool-keys/mail-ports/tunnels` | Your keys' mail connections, newest first (`keyId`, `before`, `limit`) |
| `POST` | `/v1/reseller/pool-keys/:id/topup` | Atomic cap+expiry extension (v0.3.0+) |
| `POST` | `/v1/reseller/pool-keys/:id/regenerate` | Rotate secret. Returns full record from v0.3.0 |
| `POST` | `/v1/reseller/pool-keys/:id/reveal` | Audit-logged unmask of the `pak_` (v0.5.0+) |
| `GET` | `/v1/reseller/pool-keys/audit`, `/:id/audit` | 90-day forensic log, all keys / one key (v0.5.0+) |
| `GET` | `/v1/reseller/pool-keys/:id/usage?days=30` | Per-day MB series for one key — the customer's chart (v0.14.0+) |
| `GET` | `/v1/reseller/analytics/pak-usage?days=30` | Daily GB across all keys + per-key breakdown (v0.14.0+, `traffic:read`) |
| `GET`, `PUT` | `/v1/reseller/pool-keys/key-prefix` | Read / set the prefix of keys minted or regenerated afterwards (default `pak_`); no SDK method. See [custom key prefix](docs/WHITE-LABEL.md#custom-key-prefix) |
| `DELETE` | `/v1/reseller/pool-keys/:id` | Remove key; not immediate socket termination |
| `GET` | `/v1/reseller/pool-keys/operations/lookup` | Deployed in backend r86: read by saved `Idempotency-Key` header |
| `GET` | `/v1/reseller/pool-keys/operations/:operationId` | Deployed in backend r86: secret-free original operation evidence |
| `POST` | `/v1/reseller/pool-keys/:id/resume` | Deployed in backend r86: conditional sole-cap-hold resume with `{ expectedLifecycleVersion }` |

The lifecycle routes were verified deployed on 4 November 2026, as recorded in the [contract](docs/SHARED-POOL-CONTRACT.md). Use SDK 0.15.0 or later for the corresponding client methods; SDK publication alone does not establish provider deployment. API keys need the scopes `customers:read` + `customers:write` (pool-keys), `ports:read` + `ports:write` (live sessions) and `traffic:read` (pak-usage), on an account that already holds the reseller role. The public reseller spec at [api.proxies.sx/v1/reseller/docs/openapi](https://api.proxies.sx/v1/reseller/docs/openapi) lists the 18 pool-key routes (as served on 6 December 2026) next to the sub-account / port / webhook surface; `analytics/pak-usage` is still missing there and its LLM companion `/v1/reseller/docs/llm` does not list the pool-key routes yet; `node scripts/check-reseller-routes.mjs` prints the current difference and checks that every route above still exists. The interactive Swagger UIs (`/docs/api`, `/docs/seller`) are not public (403). Also public: [api.proxies.sx/docs/gateway](https://api.proxies.sx/docs/gateway) (Pool Gateway API — Private Pool leases, x402 pool).

**Per-key country limits, usage split, own login (platform, verified 17 November 2026; typed in the SDK from 0.15.2):**
- `allowedCountries` (ISO-2 list) and `allowedTiers` (`1` Premium, `2` Plus, `3` Standard) on `POST` / `PATCH /v1/reseller/pool-keys[/:id]` limit where a key may route; a country is allowed when it is listed or its tier is listed, `null` removes a limit and `[]` is refused. A route outside the limit, or one that could leave it (`-any`, `-pin-`, `-failover-any`, `-failover-samenode`), answers `403 E_COUNTRY_NOT_ALLOWED`.
- `GET /v1/reseller/pool-keys/:id/usage?days=30&countries=10` adds `byTier` and `byCountry` (top N, the rest in `otherCountries`) with raw and balance MB; traffic from before the split is `unattributedMB`.
- A short login of your own (for example `acme`, so lines read `acme-peer-us`) is set by our team on request; see [white-label](docs/WHITE-LABEL.md#custom-login).
- Mail ports answer `403 E_PORT_BLOCKED` unless the key has `unlockedPorts` (465 and 587 only, `-mbl-` routes, reseller account enabled by Proxies.sx on request); see [mail ports](SKILL.md#mail-ports-465--587--off-by-default-per-key) and the [error table](docs/USERNAME-DSL.md#error-codes-you-will-see).

**v0.3.0 production-readiness features:**
- Persist `Idempotency-Key` and immutable intent before writes. Shared-pool mutations make one SDK attempt; reconcile uncertain outcomes using the [shared-pool contract](docs/SHARED-POOL-CONTRACT.md). Payment settlement and provider fulfilment remain separate effects.
- `X-Request-ID` returned on every response — paste in support tickets to skip log-grepping.
- `POST /:id/topup` — atomic single-write that does cap `$inc` and extends `expiresAt = max(now, current) + days`.
- Reads use bounded retries and honor `Retry-After`; shared-key and binding mutations make one attempt. Disable read retries with `retry: false`.

Migration guide for existing v0.2.0 integrations: [docs/MIGRATION-0.3.0.md](./docs/MIGRATION-0.3.0.md).

Per-language examples (Python, PHP, Go, Ruby): see [SDK README](./packages/sdk/README.md#not-using-javascript-call-the-rest-api-directly).

---

## Architecture

```
Your customer's browser                        Proxies.sx
       │                                           │
       │  1. HTTPS to your storefront              │
       ▼                                           │
┌──────────────────────┐                           │
│  Next.js app         │                           │
│  (yourdomain.com)    │                           │
│                      │                           │
│  /login              ← NextAuth magic link       │
│  /dashboard          ← <PoolPortal />            │
│  /api/stripe/*       ← Checkout + webhook        │
│  /api/pool/*         ───── ProxiesClient ────────┼─▶ api.proxies.sx
└───────┬──────────────┘                           │   /v1/reseller/pool-keys
        │                                          │
        ▼                                          │
┌──────────────────────┐                           │
│  Postgres            │                           │
│  users, sessions,    │                           │
│  customers,          │                           │
│  purchases,          │                           │
│  webhook_events,     │                           │
│  audit_log           │                           │
└──────────────────────┘                           │
                                                   │
       Customer's proxy traffic (CONNECT/SOCKS5)   │
       ──────────────────────────────────────────▶ gw.proxies.sx:7000
       with pak_ key in proxy Basic-Auth           :7001
```

**Key trust boundary:** your `PROXIES_SX_API_KEY` lives only on *your* server. The browser never sees it.

---

## Customizing

### What most resellers change

Everything a reseller typically wants to change lives in **one file**: [`apps/starter/src/config.ts`](./apps/starter/src/config.ts).

```ts
export const config = {
  brand: {
    name: 'AcmeProxies',
    tagline: 'Enterprise-grade mobile proxies',
    supportEmail: 'hello@acme.example',
    primaryColor: '#7c3aed',
    accentColor: '#10b981',
    logoUrl: '/logo.svg',
  },
  pricing: [
    { id: 'starter', displayName: 'Starter', gb: 5,   priceUsd: 35 },
    { id: 'pro',     displayName: 'Pro',     gb: 25,  priceUsd: 150 },
    { id: 'scale',   displayName: 'Scale',   gb: 100, priceUsd: 500 },
  ],
  countries: ['us', 'gb', 'fr', 'nl', 'pl', 'ge'],
  primaryCta: 'Get started',
  legal: { tosUrl: '/terms', privacyUrl: '/privacy' },
};
```

### For AI-agent-assisted customization

Read [`CLAUDE.md`](./CLAUDE.md) at the repo root and [`apps/starter/CLAUDE.md`](./apps/starter/CLAUDE.md). They document every common task (change brand, change pricing, add a country, add an admin page) with file paths and line numbers. An AI agent can execute any of them without grepping the source.

---

## Deploy

### Self-host on a VPS ($5/month+ works)

```bash
git clone <your-fork> pool-portal && cd pool-portal/apps/starter
cp .env.example .env           # fill in production values
docker compose up --build -d   # Postgres + app, auto-migrates
```

Point Caddy / nginx at `localhost:3000` for TLS. Example Caddy config:

```
yourdomain.com {
  reverse_proxy localhost:3000
}
```

Details: [apps/starter/README.md](./apps/starter/README.md).

### Requirements

- Node.js 20+
- pnpm 9+ (`corepack enable`)
- Docker (optional — you can bring your own Postgres)
- Proxies.sx reseller API key (mint at [client.proxies.sx/account](https://client.proxies.sx/account))
- Stripe account (test mode is fine for development)
- Production email requires an SMTP host and sender. Local development can print the sign-in link to the console.

---

## Security

Verify these controls in your deployed application; this list is not a claim that
every release has passed an independent audit:

- ✅ **No secrets are ever committed.** Only `.env.example` with placeholders.
- ✅ **SQL is parameterized** — `pg` `$1` placeholders, never string interpolation.
- ✅ **Stripe webhooks verify signatures** — required signature check, never disabled.
- ✅ **One delivery per paid checkout session.** The `purchases` row is unique per Stripe session and carries the delivery state; `webhook_events` logs handled events.
- ✅ **`/me` responses uncacheable** (`Cache-Control: private, no-store`).
- ✅ **API keys stay server-side.** The `proxies` client is never imported in `'use client'` files.
- ✅ **Sessions are database-backed** — not JWTs — so signout is instant.
- ✅ **Dev-mode console logger** means you can test the full auth flow with zero SMTP setup and zero risk of accidentally emailing yourself from production.

If you find a vulnerability, please email `security@proxies.sx` rather than opening a public issue.

---

## Contributing

Contributions are welcome. Please:

1. Open an issue first for non-trivial changes — saves us both time.
2. Match the coding style (strict TypeScript, no `any` unless commented, parameterized SQL, no new dependencies without discussion).
3. Add tests for any new SDK or hook functionality.
4. Update the relevant README + `CLAUDE.md` if behavior changes.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the full guide.

---

## FAQ

**Q: Why NextAuth and not Clerk / Auth0 / Supabase Auth?**
A: NextAuth (Auth.js) is free and runs on your own Postgres. Every other option either costs money per MAU or couples you to a third-party service. Magic-link email is all most reseller businesses need.

**Q: Why raw Postgres and not Prisma / Drizzle?**
A: A `schema.sql` file is readable by anyone who knows SQL. There's no generated client, no migration framework to learn, no hidden magic. The whole data layer is ~30 lines in [`src/lib/db.ts`](./apps/starter/src/lib/db.ts).

**Q: Why Stripe-only?**
A: Stripe is the default rail in `apps/starter/` because it's what most resellers want for human customers. For **AI-agent customers**, you can accept USDC via x402 today — see [`docs/X402-RESELLER-INTEGRATION.md`](./docs/X402-RESELLER-INTEGRATION.md). Both rails run side-by-side in the same app, settling into the same `psx_` account balance.

**Q: Can I use this without being a Proxies.sx reseller?**
A: You need a Proxies.sx reseller API key to mint `pak_` sub-keys. Sign up at [client.proxies.sx](https://client.proxies.sx), ask us to enable reseller access on the account (it is granted by an admin, not self-serve), then mint an API key with the scopes listed above.

**Q: What's my cost structure?**
A: You pay Proxies.sx wholesale (current rates + volume tiers in your [client.proxies.sx](https://client.proxies.sx) dashboard). You set your retail price. Stripe takes 2.9% + 30¢ per transaction on top.

Larger resellers can negotiate custom wholesale pricing. The published country-tier prices ($0.75 / $1.50 / $4.00 per GB) and volume tiers are the self-serve list rates (live in `GET /v1/gateway/pool/stock` → `pricing`); from 1 TB prepaid we quote from $0.50/GB on the peer pool; your wholesale rate is per agreement and is not published by any endpoint. If you are moving serious volume or want committed pricing, contact us.

**Q: Can I fork and re-brand without attribution?**
A: Yes — MIT license. Do whatever you want. No attribution required.

---

## License

MIT © 2026 Proxies.sx — see [LICENSE](LICENSE).

---

<div align="center">
<sub>Built by <a href="https://proxies.sx">Proxies.sx</a> · Docs: <a href="https://client.proxies.sx/pool-proxy">client.proxies.sx/pool-proxy</a></sub>
</div>
