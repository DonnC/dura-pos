---
name: flutter-engineering
description: Implement, debug or review Flutter and Dart code in the Dura client workspace with current APIs and the project's engineering standard. Use project-specific workflows for backend modules.
---

# Flutter engineering

Read `client/AGENTS.md` and
`client/.ai/flutter-engineering/FLUTTER_ENGINEERING.md`. Apply
`flutter-product-engineering` for Dura's package boundaries and `dura-tdd` for
behaviour changes; `dura-ui` covers screen implementation.

- Inspect the SDK pin, lockfile, existing implementations and tests before
  selecting APIs. Check current official Flutter, Dart and package documentation
  for version-sensitive changes. Do not upgrade the SDK without authorisation.
- Run workspace commands from `client/`. Dependencies belong to the package
  that uses them; avoid unused workspace-root dependencies.
- Use current Riverpod APIs for feature coordination. Keep presentation free
  of persistence, networking and business rules. Put Dio configuration and
  typed failures behind the backend adapter when networking is needed.
- Material widgets and theme types use `material_ui`. Keep framework-neutral
  types in `flutter`, and use google_fonts with bundled assets and fetching off.
- Preserve text scaling, labelled controls, theme tokens and distinct narrow
  and wide layouts. Handle interruptions and dispose owned resources.
- Run the focused behaviour tests, then `dart run melos run verify` for the
  affected workspace. Do not suppress failing checks or claim unrun checks.

Document actual behaviour, contracts and compatibility effects. Keep changes
within the agreed feature and do not infer publication permission from a build.
