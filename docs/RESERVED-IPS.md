# Reserved IPs — exclusively leased devices

**Choose the pool explicitly in every connection setup.** Do not rely on the SDK's `mbl` default; use the intended pool and matching stock scope. See [pool selection](./USERNAME-DSL.md#choose-the-pool-explicitly), including residential-only filtering and the `safe` PAK override.

A **Reserved IP** is a lease on one specific device. While the lease is live,
that device is held for a single customer: the gateway refuses to serve it to
anyone else, and the customer's credential keeps pointing at it even after the
device is rotated underneath them. One caveat as deployed: releasing or rotating
a lease does not close sockets that are already open, so a connection the
previous holder opened can keep using the device until it closes.

This is the strongest IP-hold the platform offers short of dedicated hardware.
It is the answer to "sticky isn't sticky enough" — see
[the DSL reference](./USERNAME-DSL.md#1-sticky-pins-the-modem-not-the-ip) for
why plain sticky is not that.

> **Status.** Reserved IPs live on the Private Pool product surface
> (`/v1/private-pool/*`), not the reseller `pool-keys` API, and the feature is
> flag-gated on the platform. `@proxies-sx/pool-sdk` does **not** wrap these
> routes — call them with your own HTTP client. Confirm availability for your
> account before you sell it downstream: `reservedIp.enabled` in
> `GET /v1/gateway/pool/stock` (it read `true` on 5 December 2026), and an
> account that has never bought GB is refused with `403` "Reserved IPs are
> available once you have bought GB".

---

## How it works

```
POST /v1/private-pool/:poolId/leases
      │  acquire a device matching { country, ipType, carrier }
      ▼
lease  { leaseId: "l23d4e83c5b", … }
      │  the backend writes a pointer:  lease:<leaseId> → endpointId
      ▼
credential embeds  -pin-lease-l23d4e83c5b
      │  the gateway reads the pointer on every connect
      ▼
whichever device the lease holds RIGHT NOW
```

The lease id — not a device id — is what goes in the credential. That
indirection is the whole design: rotating a lease to a different device
rewrites the pointer, so a credential the customer copied once stays correct
forever. A raw `-pin-device-<id>` would silently route onto hardware the lease
no longer reserves.

The generated username looks like this:

```
psx_acme-peer-us-sid-res01-pin-lease-l23d4e83c5b-rot-sticky
```

`-rot-sticky` is always emitted, and `-failover-<policy>` is appended whenever
the lease's failover policy is anything other than the `samecountry` default.

---

## The caveat that matters most: an offline device refuses, then the lease moves

**A `-pin-lease-` request is never served from ordinary shared stock.** The
gateway resolves a lease pin to one of four outcomes, and none of them
substitutes another device at connect time (gateway `ca2c21543`, live since
4 December 2026; lease pins have refused rather than substituted since August
2026):

| Outcome | What happened | Answer |
|---|---|---|
| `honored` | Lease resolved, owned by this customer, device online | served |
| `unavailable` | The leased device is offline (a blip under a minute is ridden out on the same device) | `502 E_NO_STOCK_COUNTRY`, "The pinned device is offline …" |
| `released` | The lease expired or was released, or points at a device that no longer exists | `502 E_LEASE_ENDED` |
| `taken` | Held by a different customer, or at its customer cap | `502 E_NO_STOCK_COUNTRY`, "The pinned device is held by another credential …" |

What happens next is decided by the lease's `failover` setting, on the
platform rather than in the gateway:

- **Any setting except `strict`** (the default is the pool's, normally
  `samecountry`): after about three minutes offline, on the platform's next
  lease check, the lease moves to a fresh device inside that scope (same
  country; same carrier with `samecarrier`), the same way a manual rotate does.
  The credential does not change and works again at once, from a new device and
  therefore a new IP. The lease list shows the move in `lastFailover`
  (`{ at, reason }`, the latest move; `reason` is for example `offline`). If no
  replacement is free, a lease on an offline device keeps waiting, and a lease
  whose hold on the device is lost (the device left the network) ends
  (`E_LEASE_ENDED`).
- **`strict`** ("Stop if unavailable" on client.proxies.sx): the lease is never moved automatically. It
  waits while its device is offline, but if the hold on that device is lost for
  about three minutes (the device left the network) the lease ends. Manual and
  token rotation still work.

```jsonc
POST /v1/private-pool/:poolId/leases
{
  "country": "us",
  "ipType": "residential",
  "failover": "strict"      // ← wait for this exact device instead of moving
}
```

**Sell it accordingly.** "This exact exit or nothing" is `strict`. "Keep my
line working, a new IP is fine" is the default. Either way the customer sees
an error during the outage, not someone else's IP, so tell them before it
happens: an outage of a reserved device reads as a gateway fault otherwise.

Before 5 December 2026 this section said an offline leased device was
silently replaced with unreserved shared stock unless the lease was `strict`.
It has not been true since August 2026: the `substitutable` check in the
gateway's `redis/endpoint-pool.ts` excludes lease pins. Only a
legacy `-pin-device-` / `-pin-port-` pin substitutes (see
[pinning](./USERNAME-DSL.md#pinning-port-device-lease)).

---

## Lifecycle

All routes are under `https://api.proxies.sx/v1/private-pool` and authenticate
with either a JWT or a `psx_` API key (`JwtOrApiKeyAuthGuard`). Every lease is
scoped to the calling user's own pool. Traced to
`src/private-pool/private-pool.controller.ts`.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/:poolId/leases` | List this pool's reserved IPs. Each row carries `lastFailover` (`{ at, reason }` of the latest automatic move, or `null`) since backend r132, 28 November 2026 |
| `POST` | `/:poolId/leases` | Acquire one. Body: `country`, `ipType?`, `source?` (`mbl` carrier modems, `peer`, or `any`), `carrier?`, `asn?` (peers only), `city?`, `state?` (match only a device whose location is proven stable; the gateway's own `-city-` / `-state-` routing matches peers only), `idleTtlSec?`, `failover?` |
| `POST` | `/leases/:leaseId/rotate` | Move the lease to a different device in the same country, now |
| `POST` | `/leases/:leaseId/extend` | Change the idle keep-window |
| `DELETE` | `/leases/:leaseId` | Release back to the pool |
| `PATCH` | `/leases/:leaseId/rotation-mode` | Body `{ mode, failover? }` — `off` (hold, the default) or `auto5`/`auto10`/`auto20`/`auto60` |
| `POST` | `/leases/:leaseId/rotation-token` | Issue or regenerate a public rotate link (old link stops working) |
| `DELETE` | `/leases/:leaseId/rotation-token` | Revoke that link |

Rate limits observed in the controller: acquire 20/min, rotate 10/min. Rotation
also carries a per-lease hourly budget — exceeding it returns `409` with a
"rotated too many times in the last hour" message.

Acquire refuses with `409` when no matching device is free. When a reservation
would take one of the last free devices of a country, the `409` body is coded
(backend r140, 1 December 2026): `error: "reserve_capacity_pending"`, or
`"reserve_peer_capacity_pending"` when only modems may still be taken there.
Its `message` names the next step (another country, a Private modem, or asking
Proxies.sx to set that country up for the order) and never a device count.
Branch on `error`, show `message`.

### Idle window

A lease is held while it is *in use* and for `idleTtlSec` after the last byte.
The window is clamped to **10 minutes – 24 hours** and defaults to 24 hours.
Separately, a reservation on a **peer** device ends `peerMaxAgeHours` after it
was made (24 h at the time of writing — read `reservedIp` from
`GET /v1/gateway/pool/stock`); modem reservations never age out. If a customer's
workload pauses longer than the window, the lease lapses and the device
returns to the shared pool — and
because a lapsed lease is `released`, their credential then fails closed rather
than silently routing elsewhere. That is the correct behaviour, but it will
read as an outage to a customer who was not told about the window. Set
`idleTtlSec` to cover their real duty cycle.

### Rotation

Two independent controls, easy to confuse:

- **`rotation-mode` on the lease** — `off` by default, meaning *hold this
  device*. Set `auto5`…`auto60` to have the lease periodically move to a
  different device while in use.
- **`POST /leases/:leaseId/rotate`** — move to a different device right now.
  Same country, ~10 s cooldown, hourly budget.

Both change the *device*, and therefore the exit IP. Neither performs a
carrier-level IP reset on a peer device: peers do not expose one. For a modem,
a true carrier IP reset is a separate ProxySmart action, not this route.

The `-rot-sticky` token inside the credential is unrelated to either — it is
gateway routing behaviour, and the lease pin already pins harder than sticky
does.

---

## Reselling it

Reserved IPs are the natural top of a reseller ladder:

| Tier | Product | IP behaviour |
|---|---|---|
| Entry | Shared pool `pak_` | Rotates; `sticky` holds a device, carrier may re-NAT |
| Mid | Shared pool + `-rot-sticky-strict` | Held device, stability-floored selection |
| Top | **Reserved IP** | Exclusively leased device, held across rotations |

Because leases sit on the Private Pool surface rather than the self-serve
pool-keys API, treat this as a **quote / provisioned** tier rather than an
instant-checkout SKU. Collect country, IP class, and expected concurrency, then
provision leases against your own pool and hand the customer the generated
credential.

Traffic bills exactly like the shared pool — **$4.00/GB list, discounted to
$2.40/GB on a single order of 250 GB+, duration free, with the country-tier
burn when `pricing.live` is on** — from the same GB balance. Anything above
that is your retail margin.

The discount tier is set by the quantity on **one purchase**, not by a monthly
running total (`VOLUME_DISCOUNTS` in `src/billing/slot-tier.service.ts` —
"based on single purchase quantity"). Topping up 10 GB at a time all month
earns **0%** every time, so a lease priced against an assumed 40% monthly tier
loses the difference on every GB. Full table:
[`PRIVATE-POOL.md`](./PRIVATE-POOL.md#pricing).

### Honesty rules

These are not style preferences; breaking them generates refunds.

- **Never print, log, or display a peer exit IP.** The lease list returns the
  held device's current exit IP (`observedIp`) to *you*, the pool owner, while
  the hold is live; the kit's server handlers strip it before anything reaches
  a customer's browser, and your own code must do the same. Availability is
  counts per country, always. IP-reputation vendors scrape exposed inventories
  and pre-blacklist them, which poisons the pool for every customer on it.
- **A lease reserves a device, not an address.** A mobile carrier can still
  re-NAT a held modem. Residential peers hold addresses far longer, which is
  why `ipType: 'residential'` is usually the right choice for a Reserved IP
  sold on IP-hold.
- **Do not describe committed peer capacity as "exclusive hardware."**
  Exclusivity is what a *lease* gives you, per device. See
  [`PRIVATE-POOL.md`](./PRIVATE-POOL.md) for the broader Private Pool product.
- **Say the offline caveat out loud** before a customer discovers it in
  production.

---

## Verify a reserved credential actually routes

Same proof as any other credential — see
[Verify it works](./USERNAME-DSL.md#verify-it-works):

```bash
curl -x "http://<username>:<pak>@gw.proxies.sx:7000" https://api.ipify.org
```

Then confirm the *hold* by repeating it. With a live lease you should keep
landing on the same device. If the address changes, check in this order:

1. Is the lease still live? A lapsed lease fails closed — you would be seeing
   an error (`E_LEASE_ENDED`), not a different IP.
2. Did the lease move? Read `lastFailover` and `rotateCount` in the lease
   list: after a device outage of a few minutes a lease that is not `strict`
   is moved to a fresh device, and an `auto*` rotation mode moves it on
   schedule. Either way the IP changes with the device.
3. Neither? Then it is carrier CGNAT re-NATting a held device — expected on
   mobile, rare on residential.
