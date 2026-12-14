# Decision: Flutter 3.50 and standalone Material widgets

Status: Accepted
Date: 2026-12-09
Roadmap slice: phase 1 (workspace and quality)

## Problem and evidence

Flutter 3.50 deprecates the SDK's Material library. On Flutter 3.50.2, the
foundation's existing imports produce 44 analysis notices and fail the verify
gate. The workspace still pins 3.47.9 in decision 0001.

## Decision

- Pin Flutter 3.50.2, with Dart 3.14.2, in `client/.flutter-version`.
- Import Material widgets and theme types from `material_ui` in the app, UI
  package and their tests. Keep framework-neutral imports in `flutter`.
- Use google_fonts 9 with the same bundled Roboto assets and runtime font
  downloads disabled. Its theme types match the standalone Material library.
- Keep Riverpod, go_router, the shared Dura theme and the existing package
  boundaries. Dependencies belong to the package that uses them.
- Use Android Gradle plugin 9.3.3, Gradle 9.5.0 and Kotlin 2.4.21 to meet
  Flutter 3.50's recommended build-tool versions. AGP's
  [compatibility table](https://developer.android.com/build/releases/agp-9-3-0-release-notes)
  specifies Gradle 9.5.0 and JDK 17 for the 9.3 series.

The migration follows Flutter's
[standalone design-library guide](https://docs.flutter.dev/release/breaking-changes/material-ui-and-cupertino-ui)
and the [google_fonts changelog](https://pub.dev/packages/google_fonts/changelog).

## Compatibility and reversal

No business workflow, event, database, workbook layout or hub protocol changes.
Existing on-device data is unchanged. The product version remains a development
release; this is not a publication.

The SDK pin and lockfile identify the build environment. Reverting this migration
requires reverting the Material imports and google_fonts dependency together.
Golden comparisons remain paused under decision 0013; their older images do not
qualify the new renderer.

## Acceptance

The workspace verify command must pass without suppressing deprecations, and
Drift regeneration must leave no generated-code drift. UI tests keep interaction,
accessibility, contrast and lifecycle checks enabled. Android debug compilation
checks packaging separately from physical-device behaviour.
