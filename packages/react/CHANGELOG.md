# Changelog — `@proxies-sx/pool-portal-react`

All notable changes to this package are documented here.

## 0.15.3 — 2026-12-06

- `<PoolSessionSpawner>` stock labels match the client.proxies.sx country picker: **Strong stock / Available /
  On request** (both the lowest band and an empty country read "On request"; the exported `StockDepth` values are
  unchanged, so this is not a breaking change). The hint under an on-request country asks for the countries and volume
  needed, since devices are brought online for the order; for an empty country it adds that the URLs return 502
  `E_NO_STOCK_COUNTRY` until then. The amber band no longer shows a warning, and the legend reads green / amber / red.
- Released with `@proxies-sx/pool-sdk` 0.15.3 (README only).

## 0.15.2 — 2026-12-05

- Released with `@proxies-sx/pool-sdk` 0.15.2 (typed per-key country limits). No component change; two source
  comments no longer use the word "thin".

## 0.15.1 — 2026-12-05

- No supplier platform name in `<PoolDocsPanel>`; the stock-depth label for the lowest band reads "Low" (the `StockDepth` value stays `'thin'`); the README `pool`/`countries` note says which countries the `mbl` pool routes instead of naming a country without stock.

Synced against the live platform (backend r146 `6bc9aa43`, gateway `ca2c21543`) on 5 December 2026.

- **`<PrivatePoolPanel>`** no longer tells customers that an offline reservation is served from shared stock.
  The gateway has refused `-pin-lease-` requests on an offline device, rather than substituting, since August
  2026; the platform then moves the lease to a fresh device after a few minutes unless it is `strict`. The
  failover hints, the note under the list and the offline status line now say that, and `strict` is labelled
  "Stop if unavailable", as on client.proxies.sx. `any` and `samenode` are described as legacy values that move like `samecountry`.
- **`PoolLease.lastFailover`** (`{ at, reason } | null`, optional): the latest automatic move of a lease, which
  the platform returns since backend r132 (28 November 2026). `createPoolApiHandlers` already forwarded it; it
  is now typed and covered by a test.
- `PrivatePoolPanelProps.pak` JSDoc: a lease pin under another key is refused, not routed onto shared stock.

## 0.15.0 — conservative session and quota handling (4 November 2026)

- Forward caller operation tokens through regeneration and preserve successful provider results when an audit callback fails.
- Validate key identity, raw usage, cap, enabled and expiry observations; secret-bearing responses use `no-store`.
- Retain existing session rows on refresh failure, expose truncated inventory, disable unsafe bulk release, and send observed binding generations on selected release.
- Keep uncertain release outcomes visible; hosts must persist those outcomes across application restarts.
- Show missing or invalid quickstart usage as unavailable, while retaining genuine zero and measured quota overshoot.
- Updated routing help removes fixed-IP, distinct-IP and exact timing promises. Depends on `@proxies-sx/pool-sdk ^0.15.0`.

The independent starter payment example still requires durable fulfilment before production use; see [issue #4](https://github.com/bolivian-peru/proxy-reseller-kit/issues/4).

## 0.14.0 — live-API sync (Nov 2026)

Synced against the live platform (backend r84, gateway `d2e9f99e`) on
2026-11-03. Depends on `@proxies-sx/pool-sdk ^0.14.0`.

### Changed

- **`<PoolPortal>` incident banner** renders the live `message` field; the
  previous `title` / `description` never existed on the wire, so the banner
  rendered empty.
- **`<ActiveSessionsTable>`** drops its IP column: the platform returns no exit
  IP for a session, so the column always showed `—`.
- **`<PrivatePoolPanel>`** lease rows show the lease id, country / region /
  city and carrier instead of `ipMasked`, which the platform does not return.
  `PoolLease.ipMasked` is removed; `city`, `region` and
  `nextRotationEligibleAt` are added.
- **`createPoolApiHandlers`** strips `observedIp` (the held device's exit IP,
  returned to the pool owner only) from every lease row before it reaches the
  browser, alongside the existing `strings` strip. A device exit IP never
  leaves the server.
- **`AcquireLeaseInput`** gains `asn`, `city`, `state` (forwarded to the
  platform); `idleTtlSec` is documented with the live clamp (600–86400 s,
  default 86400).
- City / region / carrier copy in `<PoolSessionSpawner>` and `<PoolDocsPanel>`
  now describes them as hard filters (the live gateway refuses, it does not
  widen). The spawner still omits city / state on `mbl`, where they could only
  refuse.
- `<PoolDocsPanel>`: auth results are cached 30 s for failures too; `-session-`
  is an accepted alias of `-sid-`.

### Added

- **`GET <route>/usage?days=N`** server handler — the signed-in customer's
  per-day usage series via `poolKeys.usage()`, scoped through `getUserKeyId`
  exactly like `/me`.

## 0.12.1 — pick up pool-sdk 0.11.0 (Jul 2026)

No change to this package's own code. The dependency range on
`@proxies-sx/pool-sdk` moves to `^0.11.0` so consumers get the widened
`getCarrierStock()` — full carrier catalogue across every country, both pools,
and `ipType` for mobile-vs-residential filtering.

Why a release was needed at all: on a 0.x version `^0.10.0` means
`>=0.10.0 <0.11.0`, so the previously-published 0.12.0 would have resolved to
sdk 0.10.0 forever and silently withheld the new API from React consumers.

## 0.10.0 — Private Pool panel (Jul 2026)

- **`<PrivatePoolPanel>`** — a drop-in Private Pool management layout: a header
  (pool name + quality-tier badge + optional usage bar) over the same
  `<PoolSessionSpawner>` customers already use, so a reseller can offer a branded
  Private Pool product with one component. Pass the `pak_` key (minted server-side
  with `qualityTier: 'safe'`) as `pak`, plus optional `label` / `usedGB` / `capGB`
  / `deviceCount`. Now exported from the package root.
- **Failover control on `<PoolSessionSpawner>`** — a failover-scope selector
  (`samecountry` | `samecarrier` | `samenode` | `any` | `strict`) matching
  `client.proxies.sx/pool-proxy`. Emits the `-failover-<v>` token (the default
  `samecountry` is omitted). Adds the `defaultFailover` prop, the exported
  `FailoverPolicy` type, and `failover` in `SpawnMeta`.
- Depends on `@proxies-sx/pool-sdk ^0.9.0` (adds `qualityTier` + `PoolQualityTier`).

## 0.9.0 — Carrier/ASN targeting UI (Jul 2026, on npm)

- **Carrier/ASN selector** in `<PoolSessionSpawner>` — pick a carrier (or exact ASN)
  per spawn; emits `-carrier-` / `-asn-` username tokens via pool-sdk 0.8.x.
- **`usePoolCarrierStock(apiRoute, country)`** hook + `GET <route>/stock/carriers`
  server route: per-carrier endpoint counts for one country (30s poll).
- Removed the non-functional city control from the spawner.
- `defaultTtlSecondsForRotation` now re-exported from the package root (was only
  importable from the spawner module despite being documented).
- Depends on `@proxies-sx/pool-sdk ^0.8.1` (client-side sid validation).
- Published to npm — first registry release since 0.5.1; 0.6.x–0.8.0 below shipped
  only as GitHub tarballs.

## 0.8.0

- **Pool model clarified.** `peer` is the **community SDK network** (mixed mobile + residential
  home/ISP IPs) — no longer mislabeled "residential only". Added `any`/`best` to the `Pool` type
  and the `<PoolSessionSpawner>` pool picker.
- **Per-pool country stock.** Docs + components clarify that country availability differs by pool;
  filter the country picker by the selected pool (`countries[CC].modem` / `.peer`).
- Throughput-floor note (`PEER_THROUGHPUT_FLOOR_KBPS` ~500 KB/s) added to the guide.

## 0.7.0 — rotation-mode copy corrections

- `<PoolSessionSpawner>` rotation picker + `RotationMode` copy corrected:
  `hard` pins like `sticky` — NOT "new IP per request" (at routing time
  `hard` ≡ `sticky`).

## 0.6.2 — Sticky-rotation copy reflects smart-selection (May 2026)

UI-copy and docs release that aligns the React components with the gateway's
new sticky-session behavior (#295 Phase 1).

### Changed

- **`<PoolSessionSpawner>` rotation picker** — sticky label changed from
  `'Sticky (no rotation)'` to `'Sticky (pin to most IP-stable modem)'`; hard
  label changed from `'Hard (new IP per connection)'` to `'Hard (new modem
  per connection)'`. Reflects that the gateway pins the MODEM not the IP,
  and now smart-picks the most IP-stable modem available.
- **`<PoolDocsPanel>` rotation modes table** — sticky / hard descriptions
  rewritten to explain the smart-selection behavior, the Layer-1-vs-Layer-2
  reality (carrier CGNAT can still rotate the IP on a held modem), and link
  to the wiki "Sticky Sessions and Rotation" page for the full explanation.
  `auto*` rows reworded to "new modem every N minutes" (was "new IP every
  N minutes" — now technically accurate).
- **React package README** — `<PoolSessionSpawner>` section now documents
  the `sessionType` semantics table (unique / same / none) and the sticky
  smart-selection caveat with the wiki link.

### Wire-compatible

No prop-signature changes. No new dependencies. Existing apps render the
new copy automatically on next build.

### Background

See `@proxies-sx/pool-sdk@0.6.1` CHANGELOG for the corresponding type-docs
update, and gb-system-api commit `e4d5bb5e` for the gateway-side blip-grace
fix + the matching `ipStabilityScore` smart-select work.

## 0.6.1 — Session routes scoped via `getUserKeyId` (`{ pakId }`) [released via GitHub tarball v0.6.1]

Depends on `@proxies-sx/pool-sdk@^0.6.0`. Completes the multi-tenant session
fix end-to-end: `createPoolApiHandlers()` now threads the per-request
`getUserKeyId` into **every** session route, so customers only ever see and
close their own sessions — no host-side wrapper needed.

### Fixed / Changed

- **`handleListSessions` / `handleCloseSession` / `handleCloseAllSessions`** now
  resolve the caller's key id via `getUserKeyId` and pass it as `{ pakId }` to
  the SDK. A user with no key gets an empty list / no-op close (never an unscoped
  account-wide call). Supersedes 0.5.2's client-side ownership re-check.
- **`<PakQuickstart>`** added — minimal copy-the-proxy-string onboarding block.
- After upgrading to `^0.6.1`, remove any `/my-sessions` route-layer lockdown you
  added for 0.5.x and re-enable `<ActiveSessionsTable>`.

## 0.5.2 — Cross-customer session-scoping fix [superseded by 0.6.1, never published]

Closes a multi-tenant data-leak + privilege issue in the session route
handlers exposed by `createPoolApiHandlers()`. Affects any reseller
using `<PoolPortal>` (or its `<ActiveSessionsTable>` subcomponent) to
serve multiple end-customers behind one `psx_` API key.

### Fixed (cross-customer)

- **`handleListSessions`** (`GET /api/pool/my-sessions`) — previously
  called `proxies.sessions.list()` with no scope. Upstream filters by
  the API-key owner = the RESELLER, not the customer. End result:
  customer A logging into the reseller's dashboard saw every other
  customer's live sessions in `<ActiveSessionsTable>`. The handler now
  resolves the calling customer's `pak_` first and passes it as
  `sessions.list(pakKey)` so only that customer's sessions are returned.

- **`handleCloseSession`** (`DELETE /api/pool/my-sessions/:sessionKey`)
  — upstream ownership check is at API-key level only. A customer who
  discovered another customer's `sessionKey` could close it. Handler
  now lists the customer's own scoped sessions first and refuses any
  `sessionKey` that doesn't appear there (returns 404).

- **`handleCloseAllSessions`** (`DELETE /api/pool/my-sessions`) —
  previously called `sessions.closeAll()`, which closes every session
  under the API-key owner — i.e. EVERY customer of the reseller in a
  single click. Replaced with a per-session loop scoped to the
  calling customer's pak. Audit event `sessions.closed_all` still
  fires with the actual count closed.

### Changed

- **Dependency** `@proxies-sx/pool-sdk: ^0.5.1 → ^0.5.2` (needed for
  the new optional `pakKey` arg on `sessions.list`).

### Performance

- The session routes now do one extra `poolKeys.get(keyId)` round-trip
  per call to resolve the customer's `pak_`. This is acceptable —
  session-routes are user-initiated and infrequent. If the per-session
  ownership re-check becomes a hot path for high-customer-count
  resellers, a future version may cache pak resolution in-process.

Reported and patched during a live debug session 2026-05-14.

## 0.5.0 — SDK 0.5.0 bump + server.ts get() fix

Tracks SDK 0.5.0 (Pool Access Key security hardening) — bump dependency
to `^0.5.0` so apps consuming this package can use the new
`reveal` / `audit` / `auditForKey` methods on `ProxiesClient` directly.

### Changed

- **Dependency** `@proxies-sx/pool-sdk: ^0.4.0 → ^0.5.0`. Existing
  components don't use the new methods themselves; the bump unblocks
  consumers who want to.

### Fixed

- **`createPoolApiHandlers().handleMe`** now calls `proxies.poolKeys.get(keyId)`
  instead of the legacy `list().find()` workaround. The previous comment
  claimed the SDK had no single-key GET — stale since 0.3.0. Behavior
  preserved (404 returns `{ error: 'key_missing', status: 404 }`).

### NOT changed (deliberate)

- **`<PoolPortal>` still serves the full `pak_` value via `MeResponse.pakKey`.**
  This is the customer's own credential — they need it to use the proxy.
  Different from the reseller-management pattern (mask + reveal-on-demand
  for many keys). If you're building a reseller dashboard on top of this
  SDK, use `client.poolKeys.reveal()` instead of displaying `key` from `list()`.

## 0.4.1 — Pool docs panel + live stock grid

Driven by a reseller's customer-page redesign request: drop in a
technical reference + live country stock with one component each.

### Added

- **`<PoolDocsPanel>`** — drop-in technical reference. Four sections:
  How-it-works (5-step request flow diagram), Username token reference
  (full DSL grammar), IP rotation modes (with TTL table), Example curl
  (copyable, parametrized by `proxyUsername`). Pure presentational —
  no backend calls. Compose with `<PoolSessionSpawner>` and
  `<ActiveSessionsTable>` for full reseller dashboard parity with
  `client.proxies.sx/pool-proxy`.
- **`<PoolStockGrid>`** — live per-country online endpoint counts for
  both `mbl` mobile and `peer` residential pools. Two layouts: `grid`
  (responsive cards with health pills) and `compact` (one line per
  country). Auto-polls `/api/pool/stock` every 30 s.
- New CSS classes: `psx-docs-*`, `psx-stockgrid-*`. Existing brand
  variables (`--psx-primary`, `--psx-radius`, etc.) flow through.

### Backwards compatibility

Additive only. SDK peer dep stays at `^0.4.0`.

---

## 0.4.0 — Multi-port spawner + active-sessions table

Reseller-driven UX parity with `client.proxies.sx/pool-proxy`.
Resellers shipping `<PoolPortal>` can now drop in two new components
and ship the same multi-port-generation + live-session-management
experience without writing it from scratch (~600 LOC saved per
integration).

### Added

- **`<PoolSessionSpawner>`** — count slider (1–100), country / pool /
  protocol / rotation / sid-mode controls, "Generate" → N proxy URLs,
  per-row Copy + bulk Copy-all + Download .txt actions.
- **`<ActiveSessionsTable>`** — live polling of the user's sessions
  with country, sid, IP, rotation, TTL countdown, byte counts, request
  count, per-row Copy URL + Close, header Close-all action. Hides
  synthesized-sid sessions by default.
- **`buildProxyString(opts)`** — exported helper used by the spawner;
  also useful from your own code.
- **Server-side handlers** — `createPoolApiHandlers()` now exposes:
  - `GET <route>/my-sessions` — list current user's sessions
  - `DELETE <route>/my-sessions/<key>` — close one (ownership-checked)
  - `DELETE <route>/my-sessions` — close all
- **Audit events** — `session.closed`, `sessions.closed_all` callbacks
  on `onAudit`.

### Changed

- **Bumped `@proxies-sx/pool-sdk` peer to `^0.4.0`** — gives consumers
  the new `client.sessions` namespace and the `ActiveSession` type
  (which includes `proxyUrl`/`socks5Url` template fields the new
  components consume).

### Backwards compatibility

Additive only. `<PoolPortal>` unchanged. Existing hooks unchanged.
Existing `createPoolApiHandlers` GET/POST routes unchanged.

---

## 0.3.0 — Pool stock fix + SDK 0.3.1 alignment

Surfaced by a reseller's live integration audit (2026‑05‑01). The
`<StockIndicator>` inside `<PoolPortal>` was reading the old
`stock.countries.find(...)` shape that never matched the live API —
which meant **every dashboard built on this component was rendering a
blank stock indicator**.

### Fixed

- **`StockIndicator` reads the correct `stock.pools.{mbl,peer}[country]`**
  shape from `GET /v1/gateway/pool/stock`. Pre-0.3.0 it iterated
  `stock.countries` which was always `undefined`. Live numbers now
  render in dashboards.

### Changed

- **Bumped `@proxies-sx/pool-sdk` peer to `^0.3.1`** — gives consumers
  built-in retry, idempotency-key support, `topUp()`, `get()`, and
  `requestId` correlation. See the SDK CHANGELOG for the full list.
- **README example:** Stripe webhook handler now uses `poolKeys.topUp()`
  for top-ups (atomic, race-safe, idempotent) instead of the
  read-modify-write pattern over `update()`. The mint path also
  shows passing `idempotencyKey: ` `mint_${session.id}` ` for
  retry-safety.

### Migration

If you've been using `<PoolPortal showStock />` and the count was
silently rendering blank, install 0.3.0 — it just starts working.
No code changes on your end.

---

## 0.2.0

- Initial release with `expiresAt` / countdown banner support.
