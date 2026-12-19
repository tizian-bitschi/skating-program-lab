# C2 repertoire application (#155)

The new application consists of `web/` (Vue 3, TypeScript, Vite) and `service/`
(Axum/Tokio, depending on the unchanged library). Build static assets with
`npm ci --prefix web` and `npm run build --prefix web`, then run
`cargo run --manifest-path service/Cargo.toml`. Open
`http://127.0.0.1:3000`; `C2_LISTEN=127.0.0.1:3155` selects another local
address. The service serves the built assets and `/api/v1` on the same origin.
For frontend development, Vite proxies `/api` to the local service.
No production deployment, HTTPS termination or provider setup is included.

## Public boundary

`GET /api/v1/profiles` advertises the six built-in immutable profile/table
contexts and original source references. `POST /api/v1/repertoire` takes
`requestId`, `revision`, `context: { profile, ruleEdition, scoringTable }` and
`personalLimits: { jumps, spins, steps, unlevelledElements }`. Jump/spin maps
use canonical form IDs and `{ enabled, maximum? }`; steps uses the same object.
Unlevelled choices use booleans. Off is independent of Basic (0), Single (1),
and an omitted maximum. All lower eligible levels are retained, including V
variants. Unsupported JSON is rejected with 400; unavailable context and invalid
limits receive typed 422 errors. No category/edition substitution occurs.

Full metadata contains twenty regular-spin forms, six jump kinds, steps,
choreography and planned Waltz. Metadata includes category availability even
when an individual form cannot be selected. Core selection decides eligibility
and personal maxima; planned Waltz is resolved through core manual assessment.
The `core_limits` adapter is shared with subsequent assessment/search work.
The service supplies versioned element keys. Settings persist across category
changes. The [local workspace](guide/program.md#save-and-recover-a-workspace)
also keeps these settings after a reload.

The navbar, repertoire controls, empty program and empty suggestion regions
follow the selected C2 workspace structure. German, English and Russian are
available; the browser language selects the initial locale with English fallback.
Canonical codes and values are unchanged by locale. Full spin labels distinguish
Camel/Change Camel and Layback/Change Layback. Full translated names remain visible beside the canonical form IDs on every
viewport. The [ability controls](c2-ability.md) document the current layout. No assessment,
optimization, save or recovery outcome is simulated.

## Verification on 2026-11-10

- Public Axum router tests: six profiles, twenty forms, exact editions,
  unknown context, Off/Basic/omitted maxima, malformed limits, correlated
  successful replies, and an independent registered policy excluding Toe loop.
- Chrome via Playwright against the real same-origin Rust service: category
  changes preserve explicit Basic, enabled toggles change the real repertoire,
  language switching, keyboard Space toggles, canonical element codes, and
  all six built-in profiles, desktop region fit, and horizontal reflow at 1280×720, 1440×900, 390×844 and 320×900 in all three languages.
- `npm run build --prefix web` passes TypeScript and Vite production build.
- `cargo test --manifest-path service/Cargo.toml --offline` and service
  `cargo fmt --check` / Clippy with warnings denied pass (3 HTTP tests).
- Initial failures exposed an occupied port, sandboxed loopback access,
  lowercase core profile labels, an unavailable Gold non-flying fixture, a focus tooltip intercepting a control, and an overbroad text assertion matching CSp
  inside FCSp. The tests now use a dedicated port and exact canonical-code rows.
- Reference design inspected against the selected C2 image; desktop controls
  were compacted after the first screenshot exceeded the viewport height.

These are Chromium desktop/emulated viewport checks, not physical-phone tests.
Native-language domain review, screen-reader walkthrough, touch hardware,
contrast measurement, three cold-start timing runs remain part of combined acceptance. No whole WCAG or performance
claim follows from these checks. The independent registered policy is verified through HTTP and the unchanged browser build using the explicit test-service example described below.
Later releases added [manual entry, search, alternatives, exclusions, storage and recovery](guide/README.md).
No library code, CI or security configuration changed in #155.


## Registered-policy browser fixture followup

`cargo run --manifest-path service/Cargo.toml --example registered_policy`
starts an explicit acceptance fixture on `127.0.0.1:3156`. Its shared
`tests/support` constructor registers a synthetic policy based on the
source-bound Adult Bronze definitions, admitting only Lutz while retaining the
Bronze spin/step mechanisms. The fixture is not imported by the production
service. No mocked domain responses or category-name eligibility branches are
used. Its unknown category label exercises the browser's generic profile path.

The browser test checks the real advertised context, all twenty spin forms,
Lutz availability, Toe-loop unavailability, exact returned codes, and the Lutz
Off setting. It also queries the fixture's public HTTP boundary independently.
The original registered-policy HTTP regression shares the same constructor.
Playwright launches both real services and refuses to reuse an existing port,
so a different running application cannot silently satisfy the readiness check.
The new test initially failed with ECONNREFUSED before the fixture existed;
all four Chrome tests and all three HTTP tests pass with the fixture running.

The current C2 presentation uses one horizontal slider per form. Its first
position is Off; remaining positions are the service's category-eligible classes
or levels. Unlevelled forms have only Off/On. There is no additional enabled
checkbox or maximum dropdown. A saved personal ceiling survives category
changes; the displayed slider position reflects its intersection with the current
category. Pointer preview remains local until the change is committed.
