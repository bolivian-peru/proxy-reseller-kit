# Private Pool - scoped credentials and Reserved IPs

**Choose the pool explicitly in every connection setup.** Do not rely on the SDK's `mbl` default; use the intended pool and matching stock scope. See [pool selection](./USERNAME-DSL.md#choose-the-pool-explicitly), including residential-only filtering and the `safe` PAK override.

> **Synced with the live product on 5 December 2026.** Earlier revisions of this
> guide described a quote-based allocation with a monthly reservation fee, and a
> modem pool "pulled out of the shared pool". Neither matches the platform today:
> a Private Pool has the same per-GB price and no reservation fee, its devices
> are shared unless you reserve them, and exclusivity is per device, through
> [Reserved IPs](./RESERVED-IPS.md). The canonical API contract is
> [agents.proxies.sx/private-pool/skill.md](https://agents.proxies.sx/private-pool/skill.md).

The shared Pool Gateway is first-come, first-served across every online device.
A **Private Pool** is a named slice of the *same* gateway with its own credential,
its own country list and its own usage series, plus optional **Reserved IPs**:
specific devices held for one customer so nobody else routes through them. This
guide covers what it is, how it is priced, how a pool is created, and how a
reseller offers it to their own customers.

A whole dedicated 4G/5G modem with unlimited traffic, rented per day, week or
month, is a different product: a **Private modem**
([client.proxies.sx/private-modems](https://client.proxies.sx/private-modems)).

Everything here uses the same endpoint (`gw.proxies.sx:7000` HTTP / `:7001`
SOCKS5), the same kind of `pak_` key, and the same username DSL you already know -
only the credential's scope changes.

---

## When to reach for it

Point a customer at Private Pool when they say any of:

- "I need specific devices to myself - no neighbours on them." (Reserved IPs)
- "I need N sessions on N different devices." (N Reserved IPs)
- "I want a separate credential and usage per project or customer."
- "I want an enterprise / dedicated tier."

A customer who needs a whole modem with unlimited traffic wants a Private modem
instead.

If they just want to start using proxies, the shared pool (self-serve `pak_`
minting) is the right first step - Private Pool is the premium tier on top.

---

## Two pool types

A pool routes under one network token. Both types use the same gateway and DSL
and bill traffic identically; they differ in which devices the credential
selects from.

| | `-mbl-` private (Modem pool) | `-peer-` private (Peer network) |
|---|---|---|
| What the credential selects | Carrier 4G/5G modems | Devices on the peer network |
| Coverage | Check `pools.mbl` for current carrier-modem stock (`ge` is Georgia) | [Current peer country stock](https://api.proxies.sx/v1/gateway/pool/stock) in `pools.peer` |
| IP behaviour | Most stable exit behaviour; `-sid-` + `-rot-sticky` pins the modem (the carrier may still re-issue the IP) | IPs rotate naturally on the carrier - great when you *want* rotation |
| Best for | Held sessions, consistent throughput | Wide country reach, high-volume rotating workloads |
| Exclusivity | Per device, through Reserved IPs | Per device, through Reserved IPs |

**Be honest with customers:** a pool is a scoped credential on shared devices.
Never promise "the whole pool is yours" or "devices no one else touches" for a
pool as such. What *is* exclusive is a Reserved IP.

**Reserved IPs.** A *lease* holds one specific device - modem or peer -
exclusively for one customer, and the credential (`-pin-lease-<id>`) keeps
pointing at it across rotations. A lease can also be rotated to a different
device on demand; that moves the device, and therefore the exit IP, but it is not
a carrier-level IP reset (peers do not expose one). A leased device that goes
offline is **never** replaced with shared stock: the line is refused, and after
a few minutes the lease moves to a fresh device in the same scope unless it was
acquired with `failover: 'strict'`, which waits for the original device. Full
guide: [`RESERVED-IPS.md`](./RESERVED-IPS.md).

---

## Pricing

Traffic is priced exactly like the shared pool: **same per-GB price, no
reservation fee**, including for Reserved IPs.

**Traffic: $4.00/GB base**, with volume discounts on the **size of a single order**,
billed only as used from the same GB balance that covers both pools:

| GB in one order | Discount | Effective /GB |
|---|---|---|
| 1-24 GB | 0% | $4.00 |
| 25-49 GB | 10% | $3.60 |
| 50-99 GB | 20% | $3.20 |
| 100-249 GB | 30% | $2.80 |
| 250+ GB | 40% | $2.40 |

> ### The discount is per order, not per month
>
> The tier is chosen from the quantity on **one purchase**
> (`VOLUME_DISCOUNTS` in `src/billing/slot-tier.service.ts` — "based on single
> purchase quantity"), and nothing accumulates across the month. Buying
> 25 × 10 GB over 30 days earns **0%** on every one of those orders and costs
> **$1,000**; buying 250 GB once earns 40% and costs **$600**. Same 250 GB,
> $400 apart.
>
> If you resell on a monthly plan, price your COGS off **your actual order
> size**, not your customers' monthly usage — modelling it as a monthly tier
> overstates your margin by up to 40%. To capture the discount, batch your
> top-ups into fewer, larger orders.
>
> Separately, *cumulative* lifetime GB does drive the **slot tier**
> (Starter → Enterprise), which governs port-slot limits, not price. The two
> ladders look alike and are easy to conflate — only the per-order one moves
> the $/GB.

**Country tiers.** Since 2026-10-12 a GB that *exits* in a lower-tier country
uses only a fraction of a GB of balance (`burnRate` 1 / 0.375 / 0.1875 for the
Premium / Plus / Standard tiers). The tier list and whether it is in force come
from `pricing` in `GET /v1/gateway/pool/stock` — read it, do not copy it. A
`pak_` cap still counts raw GB carried.

There is no Private-Pool-specific fee. A pool built from balance draws on the
account balance at the country rate, like the shared pool; a purchase-funded
pool counts raw GB against its own cap in every country.

> Live pricing is always authoritative at [client.proxies.sx](https://client.proxies.sx)
> and in `pricing` of [`GET /v1/gateway/pool/stock`](https://api.proxies.sx/v1/gateway/pool/stock).
> The tiers above mirror the shared-pool volume discounts, per-order semantics included.

For enterprise volumes the per-GB wholesale rate is negotiable: ask Proxies.sx
with your countries and monthly volume.

---

## Creating a pool

Two ways in, both at [client.proxies.sx/private-pool](https://client.proxies.sx/private-pool)
or through the API with your `psx_` key:

1. **From balance (instant).** `POST /v1/private-pool/build-from-balance` mints
   the pool's credential on the spot and meters it against the account's GB
   balance. Its `dedicatedGb` is a display-only earmark; the owner can change it
   with `PATCH /v1/private-pool/:id/dedicated-gb` `{ "gb": <1-100000> }` (backend
   r140, 1 December 2026). The real limit is the account balance.
2. **From a purchase.** `POST /v1/private-pool/requests` files the configuration
   (`poolType`, `deviceCount`, `countries`; status `requested`, and it opens a
   ticket), then `POST /v1/private-pool/:id/activate` claims a paid GB purchase
   made in the last 30 minutes and mints the credential, capped at that purchase.

Then reserve the devices the customer needs as Reserved IPs, one lease per
device. Before you scope a pool to a country, read that country's live count in
`GET /v1/gateway/pool/stock`: scoping beyond it is the most common cause of "my
private pool does not work".

---

## Connecting (username DSL)

Same gateway, same `pak_` key - the pool token selects the network, everything else
in the DSL works scoped to the pool:

```bash
# Modem pool (carrier modems, most stable)
curl -x "http://psx_ACCOUNT-mbl-us-sid-worker01-rot-sticky:pak_KEY@gw.proxies.sx:7000" https://api.ipify.org

# Peer network (wide coverage, rotating mobile IPs)
curl -x "http://psx_ACCOUNT-peer-br-rot-auto10:pak_KEY@gw.proxies.sx:7000" https://api.ipify.org
```

`-sid-<name>` names the session, `-rot-<mode>` sets rotation, and every
targeting token — `-carrier-`, `-city-`, `-state-`, `-iptype-`, `-isp-`,
`-asn-` — is a **hard** filter that returns 502 when nothing matches (city and
state match peers only). Complete reference:
[`USERNAME-DSL.md`](./USERNAME-DSL.md).

Three things to get right in any generated string:

- **Use `-sid-`.** The gateway rewrites `-session-<id>` to `sid` for you, but
  generated strings should carry the canonical token.
- **Sticky needs both tokens.** `-sid-` alone still soft-rotates on the gateway
  default `auto10` (~10 min). Pair it with `-rot-sticky`.
- **Sticky pins the device, not the IP.** See
  [Sticky Sessions and Rotation](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/Sticky-Sessions-and-Rotation)
  and the [Glossary](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/Glossary).

---

## Offering it as a reseller

Private Pool is your natural **premium / enterprise tier**, and you have two ways
to offer it.

**Build it yourself.** You can re-create the whole
[client.proxies.sx/private-pool](https://client.proxies.sx/private-pool) product
inside your own app — the builder page, the pool dashboard, the generated
proxies, usage and top-up — using the reseller API you already have. A Private
Pool is assembled from a capped `pak_` key plus the strings you generate, not
requested from a special endpoint. Step-by-step build guide, including exactly
which guarantees the gateway enforces and which are yours to honour:
**[`PRIVATE-POOL-BUILD.md`](./PRIVATE-POOL-BUILD.md)**.

**Or run it from your own account.** Reserved-IP leases come from a Private
Pool on your own Proxies.sx account, and you hand each customer the leases you
reserved for them — see [`RESERVED-IPS.md`](./RESERVED-IPS.md). For large or
unusual requests, surface a **"request a quote" / "contact us"** action rather
than a checkout button:

- Add a "Private Pool / Dedicated capacity" card to your storefront that collects the
  customer's countries, number of devices, and monthly volume, then relays the request
  to you (or straight to Proxies.sx).
- Use it for customers who outgrow the shared pool, need held devices in specific
  countries, or ask for isolation/SLAs. A customer who needs a whole modem with
  unlimited traffic is a Private modem customer.
- Your margin model is the same as the shared pool - you set retail on top of the
  $4/GB traffic (less any wholesale rate you have agreed).

---

## Custom software and flows

Private Pool customers frequently want more than raw proxies. Proxies.sx builds
**custom data-collection software, scrapers, account-management flows, and automated
pipelines** directly on top of a private pool, developed with the customer as they
scale. If a customer's request is really "I need the outcome, not just the IPs,"
flag it with their request and it gets scoped alongside the quote.

---

## Honest FAQ

**Is a pool exclusive?** Not as a whole, for either type. A pool is a scoped
credential on shared devices; a Reserved IP is the exclusive part, one device per
lease.

**Will my IP stay fixed?** No. Mobile carriers re-issue IPs on their own schedule.
Sticky pins the *device*, not the IP. For the most stable exit use a dedicated modem
with a sticky session; peer IPs rotate naturally (which many workloads want).

**Are exit IPs shown anywhere?** Never. We report availability as device counts per
country only, and never list exit IP addresses - in the dashboard or anywhere on the
site. This protects the reputation of the reserved pool.

**What if a device goes offline?** Shared devices come and go with live stock, and
the gateway picks another one for the next request. A Reserved IP whose device goes
offline is refused rather than served from shared stock, and after a few minutes the
lease moves to a fresh device in the same scope (unless it is `strict`).

**How fast to go live?** A pool built from balance is live at once. A
purchase-funded pool goes live when it is activated against the paid purchase.

---

*See also: [`SKILL.md`](../SKILL.md) (for AI builders) and the
[wiki](https://github.com/bolivian-peru/proxy-reseller-kit/wiki/Private-Pool).*
