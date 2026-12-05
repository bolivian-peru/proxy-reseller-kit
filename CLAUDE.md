# CLAUDE.md — proxy-reseller-kit

> **Shared-pool contract update — 4 November 2026:** the [current release table and recovery contract](docs/SHARED-POOL-CONTRACT.md) supersede older shared-key retry, automatic resume and session-release guidance here. The lifecycle APIs are verified deployed in backend r86; package installation alone does not establish provider deployment. Persist intent, make one mutation attempt, recover by read-only operation lookup, and never resume from routine sync. Private-pool and provider-managed x402 payment flows remain separate.

**Explicitly choose `pool`; do not rely on the SDK mobile-pool default.**
URL builders default to `mbl`; choose `peer` for the shared SDK network,
`peer` plus `ipType: 'residential'` for residential-only routing, or `any` only
when mixed pools are intended. A `qualityTier: 'safe'` PAK forces `mbl`.
Keep discovery and generated connections on the same chosen pool.
See [pool selection](./docs/USERNAME-DSL.md#choose-the-pool-explicitly) before copying examples.

> Reading this means you're an AI agent (Claude Code, Cursor, etc.) helping a human build on top of the Proxies.sx Pool Gateway. Use this file for navigation and engineering conventions. Verify source, installed versions and the released provider contract before making runtime promises.

## What this project is

`proxy-reseller-kit` is the open-source toolkit for **reselling the Proxies.sx Pool Gateway** under your own brand. Three deliverables:

1. **`@proxies-sx/pool-sdk`** — Typed TS/JS client for the reseller API. Mint/list/update Pool Access Keys (`pak_*`), build proxy URLs with the username-token DSL, fetch live stock. Foundation.
2. **`@proxies-sx/pool-portal-react`** — Drop-in React `<PoolPortal />` + headless hooks + `createPoolApiHandlers()` Next.js route factory. Host auth, trust boundary on the server.
3. **`create-pool-portal`** — CLI scaffold for a full Next.js reseller app with auth, Stripe, dashboard. (Phase 2 — not yet built.)

## The product this depends on

Upstream service: **Proxies.sx Pool Gateway** at `gw.proxies.sx:7000` (HTTP)
and `:7001` (SOCKS5 TCP). `peer` is the mixed SDK network; `mbl` is the shared
carrier-modem pool. Fetch current routable countries, classes, pricing tiers and
freshness from `/v1/gateway/pool/stock`. Never hardcode country counts or imply
reserved hardware from a shared-pool selector. Raw PAK caps, country-weighted
reseller balance and customer retail prices are separate; see the workspace guide.

Reseller API: `https://api.proxies.sx/v1/reseller/pool-keys`. Auth with an API key (`psx_*`) minted at `client.proxies.sx/account` on an account that holds the **reseller role** (granted by Proxies.sx — `RESELLER_SELF_SERVE_ENABLED` is off on the platform, so self-activation answers "Reseller access requires approval"). Scopes the kit needs: **`customers:read`, `customers:write`, `ports:read`, `ports:write`, `traffic:read`**.

| Surface | Guard | Scope required |
|---|---|---|
| `GET /v1/reseller/pool-keys[/…]` (list, get, audit, usage) and `POST …/reveal` | `JwtOrApiKeyAuthGuard` + `ScopesGuard` + `ResellerOnlyGuard` | `customers:read` |
| `POST/PATCH/DELETE /v1/reseller/pool-keys[/…]` (mint, update, top-up, regenerate, delete) | same | `customers:write` |
| `GET /v1/gateway/pool/my-sessions` | `JwtOrApiKeyAuthGuard` + `RolesGuard` + `ScopesGuard` | `ports:read` |
| `DELETE /v1/gateway/pool/my-sessions[/:sessionKey]` | same | `ports:write` |
| `GET /v1/reseller/analytics/pak-usage` | `JwtOrApiKeyAuthGuard` + `ScopesGuard` + `ResellerOnlyGuard` | `traffic:read` |
| `GET /v1/gateway/pool/stock`, `/stock/*`, `/v1/gateway/incidents` | none | public |

Earlier revisions of this file said the pool-keys routes carried no `ScopesGuard`; the live controller (`src/reseller/reseller-pool-access-key.controller.ts`, verified 2026-11-03) applies it on every route. `hasScope()` (`src/auth/api-key.service.ts`) matches exact strings or a `prefix:*` wildcard; a missing scope is a `403` with `code: "scope_missing"` naming the scope. JWT (portal) sessions bypass scopes entirely, which is why a flow that works in the browser can still 403 from a key.

**The username DSL has exactly one source of truth in this repo: [`docs/USERNAME-DSL.md`](./docs/USERNAME-DSL.md).** It was previously copy-pasted into five files, which drifted into contradicting each other and the gateway. When gateway routing behaviour changes, update that file and let the others keep linking to it. Do not reintroduce a second full token table.

## How auth works between the layers

```
Customer's HTTP client
      │ proxy string (contains pak_customer_key)
      ▼
gw.proxies.sx:7000   ← Customer's traffic goes here DIRECTLY
(Proxies.sx gateway)

Customer's browser
      │ (normal web session)
      ▼
Reseller's deployed app (yourdomain.com)
      │ uses @proxies-sx/pool-sdk with psx_ reseller API key
      ▼
api.proxies.sx/v1/reseller/pool-keys   ← Customer NEVER touches this
```

The `pak_` key is the *customer's* credential. The `psx_` API key is the *reseller's* credential and MUST stay server-side.

## Engineering principles (how to write code in this repo)

This is a public, MIT-licensed SDK that strangers will read, fork, and trust with their customers' credentials. The bar is therefore higher than internal code: every line is documentation by example. The principles below are inherited verbatim from Anthropic's [`code-simplifier`](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/code-simplifier/agents/code-simplifier.md) agent and are binding when you modify anything here.

1. **Preserve functionality.** "Never change what the code does — only how it does it." The SDK has published consumers; a refactor that alters a return shape, an error type, or a URL-encoding edge case is a breaking change even if no test caught it. Behavior is the contract.
2. **Apply project standards.** ES modules, `function` over arrow functions, explicit return-type annotations, React `Props` types, real error handling, consistent naming. New code must be indistinguishable from the code beside it.
3. **Clarity over brevity.** "Explicit code is often better than overly compact code." A reseller debugging their integration at 2am will read this source. Optimize for that reader, not for line count.
4. **No nested ternaries.** "Prefer switch statements or if/else chains for multiple conditions." Control flow must be visible.
5. **Don't over-simplify.** Do not remove helpful abstractions, fuse unrelated concerns, or trade debuggability for cleverness. The `url.ts` token builder, the retry/jitter logic, and the runtime validators look verbose *on purpose* — that verbosity is what makes them safe to extend.
6. **Scope discipline.** "Only refine code that has been recently modified or touched in the current session, unless explicitly instructed to review a broader scope." If you're adding a method to `client.ts`, you are not reformatting `types.ts` because you opened it.

**The reasoning behind the rules:** an SDK earns trust by being predictable. Predictability is a property of the *whole surface over time*, not of any single clever commit — so the discipline is conservative on purpose. When a change to the platform contract collides with a desire for cleaner code, the contract wins and the cleanliness waits. When two implementations are equally correct, choose the one a forking stranger will understand fastest. And when you genuinely see a better shape — a clearer type, a simpler handler dispatch, a method that should exist — propose it and build it; "feel free to customize" is real, the floor is only the [Key invariants](#key-invariants) and the security model below, everything above that floor is craft you're trusted to exercise.

## Repo layout

```
proxy-reseller-kit/
├── packages/
│   ├── sdk/              # @proxies-sx/pool-sdk            ✅ built
│   └── react/            # @proxies-sx/pool-portal-react   ✅ built
├── apps/                 # reserved for create-pool-portal template
├── package.json          # workspace root
├── pnpm-workspace.yaml
├── CLAUDE.md             # this file
└── LICENSE               # MIT
```

### packages/react tasks

- **Add a new prop to `<PoolPortal>`** → edit `packages/react/src/PoolPortal.tsx`, extend `PoolPortalProps`, update README props table.
- **Add a new hook** → write in `packages/react/src/hooks.ts`, export from `src/index.ts`.
- **Add a new server handler** → edit `packages/react/src/server.ts`; keep path-based dispatch simple.
- **Restyle component without forking it** → users pass `classNames` prop or import/override the CSS custom properties from `styles.css`.

## Shared-pool customer workspace

For a Pool Proxy page, follow [POOL-PROXY-WORKSPACE.md](docs/POOL-PROXY-WORKSPACE.md)
and its typed model/fixtures. Keep the host application's existing design system.
Use explicit all/peer/carrier-modem scope, live countries and pricing, safe
settings-only saved lists (latest 50), scoped observed sessions and real protocol
diagnostics. Do not invent SDK props or a provider test endpoint. Distinguish raw
PAK allowance, weighted reseller balance and the host's own retail price. The
"Private devices" selector means shared mbl stock, not an exclusive Private Pool.
Keep stock and commercial values dynamic. This guide defines the full page
behaviour; the existing DSL and shared-pool contract own wire/lifecycle semantics.

## Two-sided dashboard pattern — ASK FIRST

When a user asks to build "a Pool dashboard" or "a reseller portal," **ask which side first** — admin or customer? Most production resellers ship both, but they're fundamentally different:

- **Admin side** (e.g. `admin.brand.com`) — operators manage tariffs, customers, top-ups, audit. Built on the reseller's existing admin framework. Calls `ProxiesClient` methods directly. Does NOT use the React components.
- **Customer side** (e.g. `dashboard.brand.com`) — end-customers self-serve. Uses `@proxies-sx/pool-portal-react` components composed into the reseller's customer-frontend.

If they say "both," build customer side first (the React components do most of the work) and layer admin on top of their existing admin app. **Never reuse customer components for admin pages** — they're shaped for one-customer-self-service, admin needs N-customer tables.

Full pattern (with concrete examples + a production reference architecture): [`docs/TWO-SIDED-DASHBOARD.md`](./docs/TWO-SIDED-DASHBOARD.md).

---

## What's new in SDK 0.3.x (read before writing code)

The SDK matured from 0.2.0 (stable surface, no retry, type-loose) to
0.3.1 (production-ready). When generating example code or migrations,
default to these patterns:

- **Read retries on by default.** `new ProxiesClient({ retry: { attempts, baseDelayMs, maxDelayMs } })` retries eligible reads on 5xx/429/timeouts/network with jitter and `Retry-After`. Pass `retry: false` to disable. SDK 0.15.0 makes one attempt for shared-pool key and binding mutations, even with an idempotency key. Do not add an automatic mutation retry wrapper.
- **Idempotency-Key on writes.** `create({ ..., idempotencyKey })`, `topUp(id, { ..., idempotencyKey })`, `regenerate(id, { idempotencyKey })`. Tie the key to a domain object (Stripe event id, ledger id, invoice id) — never `randomUUID()` inline at retry time. The durable lifecycle journal deployed in backend r86 has no TTL. The older nominal 24-hour cache had concurrent/crash gaps. After an ambiguous write, inspect the saved operation rather than repeat it; see `docs/SHARED-POOL-CONTRACT.md`.
- **Top-up via `poolKeys.topUp()`** (not `update()`). Server-side atomic single-write: `addTrafficGB` is `$inc`-d, `extendDays` extends from `max(now, current_expiresAt)` (never shortens). Replaces the read-modify-write race.
- **`poolKeys.get(id)`** for single-record fetch. Don't `list()` + filter on a known id.
- **`ProxiesApiError.requestId`** is populated from the `X-Request-ID` response header. Log it on every error path; paste in support tickets to skip log-grepping.
- **`PoolStock` shape** (fixed in 0.3.1): `{ pools: { mbl, peer }, totals, generatedAt }`. The 0.2.x type `{ countries: [...] }` never matched the live API. Runtime validator throws `ProxiesError` if upstream drifts again.
- **`Country`** is now `KnownCountry | (string & {})` — string-assignable so future-supported countries don't require an SDK bump, but `KnownCountry` keeps autocomplete for the curated list.

For migration of existing 0.2.0 integrations, see [`docs/MIGRATION-0.3.0.md`](./docs/MIGRATION-0.3.0.md).

Webhooks: the platform's `/v1/reseller/webhooks` emits port and sub-account events only — there are **no `pak.*` events live** (verified 2026-11-03), so a per-GB reseller polls `poolKeys.list()` / `audit()` / `usageSummary()`. The `pak.*` design is still a design: [`packages/sdk/docs/WEBHOOKS-DESIGN.md`](./packages/sdk/docs/WEBHOOKS-DESIGN.md).

## Common agent tasks

### Add a new country to the SDK
Edit `packages/sdk/src/types.ts` — the `KnownCountry` type union (NOT
`Country` — that's `KnownCountry | (string & {})` and is intentionally
permissive). Also update the TSDoc example in `packages/sdk/src/url.ts`. Then update `packages/sdk/README.md`.

### Bump the SDK version
Edit `packages/sdk/package.json` version field. Run `pnpm -r --filter @proxies-sx/pool-sdk build`. Publish with `pnpm publish --filter @proxies-sx/pool-sdk`.

### Add a new reseller API endpoint to the SDK
1. Add method to the relevant API class in `packages/sdk/src/client.ts`
2. Add types in `packages/sdk/src/types.ts`
3. Add TSDoc with an example
4. Add a test in `packages/sdk/test/`
5. Document in `packages/sdk/README.md`

### Change the default gateway URL (e.g. for a regional edge)
Edit `packages/sdk/src/url.ts` — the `GATEWAY_HOST` constant. This flows through to `buildProxyUrl`.

### Add a new rotation mode
Extend `RotationMode` union in `packages/sdk/src/types.ts`. Test coverage in `packages/sdk/test/url.test.ts`.

## Don't do these things

- **Never** hardcode a reseller's `psx_` API key in source, examples, or tests. Use `process.env.PROXIES_SX_API_KEY` or fixtures that are `psx_test_...` placeholders.
- **Never** expose the reseller API key to the browser bundle. The SDK is designed to run server-side. `buildProxyUrl()` is the only truly browser-safe export — even then, passing real `pak_` keys to the browser is the host app's choice, not the SDK's concern.
- **Never** log `pak_` keys in full. Truncate to `pak_...` in any log output.
- **Never** commit `.env` files. `.env.example` only.

## Development commands

```bash
# From repo root
pnpm install                              # install workspace deps
pnpm -r --filter @proxies-sx/pool-sdk build
pnpm -r --filter @proxies-sx/pool-sdk test
pnpm -r --filter @proxies-sx/pool-sdk typecheck
```

## Publishing

**Publish with `pnpm`, never `npm`.** `packages/react` depends on the sdk via
`workspace:^`, and only pnpm rewrites that to a real semver range when it packs.
`npm publish` ships the literal string, and every consumer then gets:

```
npm error code EUNSUPPORTEDPROTOCOL
npm error Unsupported URL Type "workspace:": workspace:^
```

That is not hypothetical — `@proxies-sx/pool-portal-react@0.11.0` shipped that
way and was uninstallable for its entire life on the registry, because an
earlier revision of this section said `npm publish --access public`. Verify with
`pnpm pack` + read the tarball's `package.json` before releasing:

```bash
pnpm pack && tar -xzOf *.tgz package/package.json | grep pool-sdk
#   want: "^0.10.0"      NOT: "workspace:^"
```

Order matters — the sdk must exist on the registry before react's range can
resolve for anyone installing react alone.

```bash
# from the repo root, logged in as a proxies-sx org member
pnpm install && pnpm build     # topological: sdk's .d.ts must exist before react's DTS pass
pnpm --filter @proxies-sx/pool-sdk publish --access public --no-git-checks
pnpm --filter @proxies-sx/pool-portal-react publish --access public --no-git-checks
```

Do NOT "fix" the `workspace:^` by hardcoding the version in the repo — that
makes `pnpm install` fail on a clean clone until the new version is actually
published (a bootstrap deadlock), and it drops the workspace link pnpm uses to
order the build.

## Key invariants

0. **Never be stricter than the gateway parser.** The parser is *self-healing*: it sanitizes, aliases, and defaults every optional token and never returns 400 for a bad one. A client-side validator that rejects something the gateway would have accepted converts a working request into a build-time crash. The deliberate exceptions are `sid` and `pin.id`, which are validated precisely *because* the gateway does not fail on them — a mangled value silently routes to the wrong session or drops the pin entirely, and there is no runtime error to catch. Validate only where silence is the failure mode.

0a. **A cross-package contract must name an owner for every file it touches.** The `-pin-lease-` rollout nearly shipped backend-first while nobody owned `username-parser.ts`, whose `PinConfig` lacked `'lease'` — and the parser **drops an unknown pin type silently**. Every Reserved-IP credential would have routed to a random shared exit while reporting `200`. When a change spans gateway + backend + SDK, enumerate the files first and assign each one.

1. `buildProxyUrl()` output MUST be URL-encoded — username/password may contain `@`/`:` in the user's `sid` token.
2. Regeneration changes the stored secret; authentication caches, outage grace and tunnel rechecks mean there is no fixed old-password or socket-cutoff deadline. Persist the operation before dispatch. After response loss, read the current scoped key and recover local delivery without regenerating again. Binding release does not terminate existing sockets or revoke exported URLs. Shared-key disables and resumes follow the current hold/version contract in `docs/SHARED-POOL-CONTRACT.md`.

3. `trafficCapGB` must be a **whole number ≥ 1** for an ordinary reseller, and it is checked in two places. **The DTO runs first** (`src/reseller/dto/`): `@IsInt() @Min(1) @Max(100_000)` — so `0.5`, `0.1`, or any fraction is a `400` for *everyone*, partner accounts included. **Then `assertCapAllowed()`** (`src/reseller/services/reseller-pool-access-key.service.ts`) applies the business rule: `null`/omitted means "unlimited" and is **partner-only**, rejected with `400 "An unlimited pool-access-key requires a partner account. Set a GB cap for this key."` unless the account has `poolFreeBandwidth` or the `admin` role, and a finite cap must satisfy `0 < cap <= RESELLER_MAX_PAK_CAP_GB` (default **1000**) or you get `400 "Pool-access-key GB cap must be between 1 and N"`. `0` is rejected by both, so there is no "blocked" sentinel — use `enabled: false` to disable a key. **The practical consequence: 1 GB is the smallest sellable slice.** If your product sells fractions of a GB, track that in your own ledger and still mint the pak at a whole number.
4. `expiresAt: null` means "never expires." Setting a Date or ISO string in the past is rejected by the platform — use `enabled: false` to disable a key, not a past date.
5. Expiry is enforced **inline on every auth** by the platform (`src/gateway/gateway.service.ts` compares `pak.expiresAt` to now), not by a scheduled job — the nightly 03:30 UTC cron only flips `enabled = false` for tidier admin queries, and revocation does not depend on it. Authentication caches, outage grace and existing-tunnel rechecks can delay enforcement; no fixed rejection deadline is promised.
6. The SDK never caches responses. Callers who need caching layer it themselves (React Query, SWR, etc.).

## Common agent tasks (continued)

### Add a new field to `PoolAccessKey`
1. Update the platform schema (`gb-system-api/src/reseller/schemas/pool-access-key.schema.ts`) and serializer.
2. Mirror the field in `packages/sdk/src/types.ts` (`PoolAccessKey` interface). Add to `CreatePoolAccessKeyInput` / `UpdatePoolAccessKeyInput` if writable.
3. Bump SDK + React minor versions, document in both READMEs and `SKILL.md`, regenerate the React `MeResponse.usage` shape if exposed to the dashboard.

## Server-side security model the SDK rides on (May 2026)

**`psx_` API key callers bypass fresh-auth.** The platform's `FreshAuthGuard` only fires on interactive JWT sessions. SDK consumers using a server-stored `psx_` API key never see `FRESH_AUTH_REQUIRED` 401s and don't need to handle them. This is intentional — server-side automation can't re-authenticate interactively.

**Compensating controls** (so the SDK isn't the weak link): per-key rate limit (passport-strategy enforced, plus 30 req/min on mint and reveal), the scope gate (`customers:read` / `customers:write`, see the table above), the role gate (`ResellerOnlyGuard`), and a 90-day audit log on every mutation that records `ip`, `userAgent`, `requestId`, and `authMethod: 'apiKey'`.

**Auto-suspend on cap**: top-up preserves current usage and all holds, and never resumes a disabled key. Routine synchronization and payment callbacks must not send `enabled:true`. After authorized reconciliation of raw quota, expiry, account eligibility and independent holds, the candidate conditional resume can release a sole cap hold at the expected lifecycle version. Unknown legacy disables require review; see the release-gated contract.

**Reveal + audit endpoints (shipped in the SDK since 0.5.x):**
- `client.poolKeys.reveal(id)` — audit-logged unmask (`POST /pool-keys/:id/reveal`). Returns same shape as `get()`.
- `client.poolKeys.audit({ action?, before?, limit? })` — forensic log across all keys (`GET /pool-keys/audit`).
- `client.poolKeys.auditForKey(id, { before?, limit? })` — same scoped to one key (`GET /pool-keys/:id/audit`).
- `client.poolKeys.usage(id, { days? })` — per-key daily MB series (`GET /pool-keys/:id/usage`, 0.14.0).
- `client.poolKeys.usageSummary({ days? })` — daily GB across all keys + per-key breakdown (`GET /reseller/analytics/pak-usage`, 0.14.0, `traffic:read`).

All are typed in `src/types.ts` (`PoolAccessKeyAuditEvent`, `AuditQueryOpts`, `PakUsageSeries`, `PakUsageSummary`) with TSDoc examples in `src/client.ts`.

## Documentation map (keep these in sync when behavior changes)

The kit's knowledge lives in three tiers. When you change behavior, update the tier(s) that describe it — drift between them is the most common way this kit misleads the people building on it.

| Tier | Where | Audience | Update when… |
|---|---|---|---|
| **Platform contract** | `docs/USERNAME-DSL.md`, `docs/RESERVED-IPS.md` | Anyone reasoning about routing | **Gateway behaviour changes.** These describe the server, not the SDK — verify every edit against gateway source and cite the file you read |
| **Code-adjacent** | `README.md`, `packages/*/README.md`, `SKILL.md`, this file | Agents + devs integrating or extending | The API surface, invariants, or security model changes |
| **In-repo docs** | `docs/PRIVATE-POOL.md`, `docs/PRIVATE-POOL-BUILD.md`, `docs/X402-RESELLER-INTEGRATION.md`, `docs/TWO-SIDED-DASHBOARD.md`, `docs/MIGRATION-*.md` | Devs implementing a specific pattern | A pattern's shape changes, or a new version migration lands |
| **Wiki** | [github.com/bolivian-peru/proxy-reseller-kit/wiki](https://github.com/bolivian-peru/proxy-reseller-kit/wiki) | Resellers (operational + conceptual) | Operational reality shifts — new error codes, country stock, sticky behavior |

**Facts that keep getting written down wrong.** Each of these was live in this repo and contradicted gateway source; re-check before restating any of them:

- The `pak_` is the **password**. The username is `psx_<reseller>-<pool>-<cc>-…`. No code path resolves a `pak_…` username.
- `rot: 'none'`/omitted ⇒ the gateway default **`auto10`**, not "no rotation" and not "fresh IP per request". `hard` ≡ `sticky`.
- `-sid-` alone is not sticky, and `-rot-sticky` alone does not persist. **Both** tokens.
- Sticky pins the **device**, not the IP.
- `carrier`, `city`, `state`, `iptype`, `isp` and `asn` are all **hard** filters on the live gateway (release `d2e9f99e`) — no match returns 502, nothing is widened on a retry. `city`/`state` match peers only, so they refuse on `mbl`. (0.13.x docs called `carrier`/`city` soft; that was wrong.)
- Sessions carry **no exit IP**: `GET /gateway/pool/my-sessions` allow-lists its fields and `currentIp` is not one of them. Lease rows do carry `observedIp` for the pool owner, and the kit's handlers strip it before the browser. No kit surface may show a device exit IP.
- Incidents are `{ id, severity: 'info'|'warning'|'critical', message, since }` inside `{ incidents, generatedAt, stale }` — there is no `title`.
- `ttl` is immutable once a session row exists.
- `ge` is Georgia. `mbl-de` always fails.
- Mail ports: only 465 and 587, per key (`unlockedPorts`), on an account Proxies.sx enabled for mail ports (not automatic), carrier-modem (`-mbl-`) routes only, and only while the gateway's global mail switch is on (it was off when last read, 4 December 2026; read `switchOn`). Port 25 and 2525 never open; IMAP and POP ports are refused. Never set `unlockedPorts` in a generic mint path.
- Peer is the flagship network; `mbl` is the supportive 6-country tier.
- A `-pin-lease-` (Reserved IP) is **never** served from other stock: an offline leased device is refused, and the platform then moves the lease to a fresh device unless it is `strict`. Only a legacy `-pin-device-` / `-pin-port-` substitutes. (Kit docs said the opposite until 5 December 2026.)
- Two `-sid-` values are not two devices. N sessions on N distinct devices = N Reserved IPs. Proxies.sx does not hand out device ids.
- Per-account gateway defaults are **2,000 concurrent connections and 5,000 sessions** (live since 1 December 2026; the older 500 / 1,000 figures are gone).
- A Private Pool has the same per-GB price and **no reservation fee**, and is not exclusive as a whole; exclusivity is per device, through Reserved IPs.
- **A Private Pool's country scoping is advisory, not enforced.** `allowedCountries` lives on the pool record and the gateway never reads it — it is absent from the auth response and from all routing code. Scoping is a property of the strings you generate, so a customer who edits `-us-` to `-br-` gets Brazil. The same is true of the first-party page. `qualityTier: 'safe'` (peer→mbl rewrite) is the one scoping lever the gateway *does* enforce. Never tell a reseller their country lock is server-side.

**Wiki pages** (8, MVP shipped May 2026): Home, Getting-Started, Integration-Paths, Sticky-Sessions-and-Rotation, Pak-Key-Lifecycle, x402-and-Wallet-Setup, Troubleshooting, Glossary. Editable via `git clone https://github.com/bolivian-peru/proxy-reseller-kit.wiki.git` — direct push to `master`, no PR. Four more pages are tracked-but-deliberately-unbuilt (Webhooks, Migrating-From-Another-Provider, Pricing-Strategy, Per-Country-Stock); each has an explicit trigger condition and should NOT be written speculatively — wait for the real reseller question that justifies it.

**The x402 payment rail** is documented but not yet packaged: `docs/X402-RESELLER-INTEGRATION.md` (code) + the x402-and-Wallet-Setup wiki page (operations) are canonical. A `createX402PaidProxyHandler()` factory for `@proxies-sx/pool-portal-react/server` is earmarked for **0.7.x** — until it ships, the copy-paste handler in the doc is the implementation. If you build that factory, follow the existing `createPoolApiHandlers()` shape in `packages/react/src/server.ts` and keep the verification/mint/return stages legible (see Engineering principle 5 — this is exactly the kind of code that should stay verbose).

## Future direction docs

Long-form plans for work that's been designed but deliberately not started. Read these before proposing roadmap changes — the trade-offs are already laid out.

- [`SPEC-KIT-EXTENSION-PLAN.md`](./SPEC-KIT-EXTENSION-PLAN.md) (root) — durable plan for shipping `proxy-reseller-kit` as a [github/spec-kit](https://github.com/github/spec-kit) extension. Adds `/poolkit.scaffold`, `/poolkit.audit-integration`, `/poolkit.upgrade`, etc. as slash commands on top of spec-kit's harness. Targets 0.7.x, paired with the `create-pool-portal` CLI. Has explicit trigger conditions for moving from "tracked" to "in flight" — don't act before they fire.

## License

MIT for the SDK. Apache 2.0 for the Next.js starter template (when it ships). The SDK's permissive license is intentional: we want *everyone* to build on top.
