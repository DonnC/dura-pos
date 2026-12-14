# Decision: verify locally, run CI by hand on Linux, pause goldens

Status: Accepted
Date: 2026-12-04
Roadmap slice: phase 1 (workspace and quality)

## Problem and evidence

Two checks compare files that only the operating system that made them can
reproduce:

- **Goldens.** The 22 images in `dura_ui` and the app were recorded on Windows.
  On macOS they differ by 1–6% of pixels, all along text edges; layout, colour
  and copy are the same. The Counter design is still changing, so the images
  would be re-recorded on most design changes anyway.
- **Template hashes.** `dist/manifest.json` pins each template's SHA-256. The
  generator writes the same workbook contents on macOS and Windows, but
  different zip bytes. Builds repeat exactly on one system, not across systems.

CI ran on Windows for every pull request and every push to `main`
(decision 0004).

## Decision and alternatives

- **The verify commands are the gate** for the parts a change touches:
  `dart run melos run verify` in `client/`, `npm run verify` in `backend/hub`,
  and `python -m dura_templates verify` in `backend/templates`
  ([conventions](../engineering/09-conventions.md)).
- **CI runs only when started by hand** (`workflow_dispatch`), on `ubuntu-24.04`.
  Pull requests and pushes to `main` don't trigger it, so the release job
  doesn't run. Publishing was already off in `release.json`.
- **Golden comparisons are paused.** Golden tests carry the `golden` tag, which
  `dart_test.yaml` skips. `dart run melos run test:goldens` runs them.
- **`dist/` is rebuilt on the system of whoever changes the templates,** and
  committed with its manifest.
- **Dependency updates stay monthly,** grouped per ecosystem into compatible and
  major updates.

Not chosen: keeping Windows as the only baseline, which leaves other systems
unable to pass `verify`; macOS runners; and wide pixel tolerances, which
[testing](../engineering/02-testing.md) rules out.

## Compatibility and migration

No app, event, database, workbook layout or hub protocol change. Template
contents are unchanged; only their bytes and manifest hashes change. No released
hub pins a template yet.

## Acceptance and reversal

`melos run verify` passes, with the golden tests reported as skipped. The hub's
204 tests pass, and so do the template checks, including the manifest test.

Limits: nothing checks a pull request but its author. A Linux CI run fails the
manifest test and the goldens until they have a Linux baseline, or until the
manifest compares workbook contents rather than zip bytes.

To reverse: restore the `pull_request` and `push` triggers, record baselines on
the runner, and remove the `golden` skip.
