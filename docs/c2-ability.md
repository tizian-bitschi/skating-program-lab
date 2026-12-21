# Ability and personal conflicts (#215)

See [Adjust ability](guide/program.md#adjust-ability) for the controls.
A change to a personal limit, a group or the rotation preference stops the current search.
The editor uses `entryId` in `personalConflicts` from the current assessment to identify affected rows.
It keeps the entries, required flags and credit. Category findings stay separate.
Undo restores the previous setting. The app ignores late assessments.

The [browser tests](../web/tests/ability.spec.ts) check these changes with the local service.
See the [test index](guide/program-tests.md#set-personal-limits) for expected results.

## Historical browser evidence for #168

Issue #215 replaced automatic removal with a personal conflict on each applicable row.
The images below show the earlier interface.

Screenshots cover 1280×800, 390×844 and 320×844 in English, German and Russian:

| Width | English | German | Russian |
| --- | --- | --- | --- |
| 1280 | [Controls](evidence/168/ability-1280-en.png) | [Controls](evidence/168/ability-1280-de.png) | [Controls](evidence/168/ability-1280-ru.png) |
| 390 | [Controls](evidence/168/ability-390-en.png) | [Controls](evidence/168/ability-390-de.png) | [Controls](evidence/168/ability-390-ru.png) |
| 320 | [Controls](evidence/168/ability-320-en.png) | [Controls](evidence/168/ability-320-de.png) | [Controls](evidence/168/ability-320-ru.png) |

The [previous compact presentation](evidence/168/before-1280.png) used smaller
names and abbreviated readouts. Current [jump classes](evidence/168/jumps-1280-ru.png)
remain explicit. Named removal and undo are shown at [1280](evidence/168/removal-1280.png),
[390](evidence/168/removal-390.png) and [320](evidence/168/removal-320.png) pixels.

The browser checks full names, 44px range targets, visible keyboard focus,
bottom-navigation clearance and no horizontal page overflow. These are Chrome
viewport checks, not physical touch hardware or screen-reader certification.

Verification on 2026-11-14:

- `npm run build --prefix web`: TypeScript and production build passed.
- `C2_TEST_PORT=3161 npm test --prefix web -- --workers=1`: all 71 tests passed
  against the real service, including the ten new ability scenarios. The first
  full run passed 70 tests; the locale test used its existing fallback port 3161
  while the service used 3157. The explicit shared port resolved that setup error.
- `cargo test --manifest-path service/Cargo.toml --release --offline -- --test-threads=1`:
  all 24 tests passed, including seven profiles and four workflows.
  An initial parallel Debug run exited natively with `0xc000001d`; the complete
  search group then passed serially. The slow Debug workflow matrix was stopped
  after the complete Release suite supplied the native workflow evidence.
- Independent Standards review: zero findings. Independent Spec/UI review with
  UI/UX Pro Max: zero findings, including a second inspection of final screenshots.
- `git diff --check` passed. The unchanged core and solver checks run in PR CI.
