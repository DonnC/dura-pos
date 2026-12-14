# Flutter & Dart Engineering Standard

This is the shared engineering standard for Flutter and Dart work in this repository. Project-specific architecture and product requirements may extend it, but should not silently contradict security, correctness, accessibility, or testing requirements.

## 1. First inspect, then decide

- Before changing code, inspect the repository, `pubspec.yaml`, `pubspec.lock`, `analysis_options.yaml`, existing architecture, target platforms, tests, and current Git state.
- Determine the Flutter and Dart SDK versions actually used by the project. Respect SDK constraints, FVM/asdf/version-manager files, CI configuration, and existing lockfiles.
- For new APIs, migrations, package selection, and version-sensitive implementation details, verify current stable official documentation and package changelogs. Prefer `docs.flutter.dev`, `api.flutter.dev`, `dart.dev`, package documentation, and pub.dev. Do not assume remembered API signatures are current.
- Do not upgrade the Flutter SDK, change the project's SDK constraint, regenerate platform folders, or perform broad migrations without an explicit reason and user approval.
- Preserve existing working conventions unless they are demonstrably harmful or the task asks to change them.

## 2. Default technology choices

Use these defaults for new projects unless the project has a clear, documented reason to differ:

- State management and dependency injection: Riverpod 3, using current non-legacy APIs.
- HTTP client: Dio, behind a central networking layer.
- Navigation: go_router for most app navigation; use Navigator directly only when justified.
- Unit/widget testing: `flutter_test`; Mockito is the preferred mocking library when mocks are genuinely needed. Prefer hand-written fakes for simple collaborators.
- Lints: Flutter's recommended lint set, augmented by project-specific rules where valuable.
- Models: immutable Dart types by default. Use Freezed/code generation only where it provides meaningful value; do not add generators automatically.
- Keep dependencies minimal. Resolve current stable versions compatible with the project's SDK; do not hardcode stale version numbers into instructions or upgrade unrelated packages.

Riverpod guidance:
- Prefer `Provider`, `Notifier`, `AsyncNotifier`, `FutureProvider`, `StreamProvider` and current Riverpod 3 APIs as appropriate.
- Do not introduce legacy `StateProvider`, `StateNotifierProvider` or `ChangeNotifierProvider` in new code unless a compatibility constraint justifies it.
- Use Riverpod for feature/application state and dependency injection, not every local UI toggle. Keep ephemeral widget state local when that is simpler.
- Keep providers and notifiers focused. Do not move business rules into widgets merely because Riverpod is present.

## 3. Architecture and project structure

- Prefer feature-first organisation. Each feature owns its presentation and data code; add a domain layer when business complexity, reuse, or independent rules justify it.
- Apply Clean Architecture pragmatically. Do not create a use-case class, interface, mapper, or wrapper for every trivial operation.
- Presentation code must not call Dio, database clients, or platform APIs directly. Route through repositories/services and dependency injection.
- Repository contracts should isolate features from remote/local implementation details where replaceability has real value.
- Keep dependencies pointing inward: UI depends on application/domain abstractions; data implementations fulfil those abstractions.
- Keep `core` for genuinely cross-cutting infrastructure, `shared` for reusable UI/design-system elements, and feature-specific code inside its feature. Avoid dumping unrelated code into global `utils.dart` or `constants.dart` files.
- A reasonable starting shape is `app/`, `core/`, `shared/`, and `features/<feature>/{data,domain,presentation}/`. Do not force empty layers into every feature.

## 4. Widgets and UI composition

- Prefer `StatelessWidget`/`ConsumerWidget` and immutable inputs by default. Use stateful widgets when local lifecycle, controllers, focus, animation, or ephemeral interaction state requires them.
- A widget is a UI unit, not a place for networking, persistence, or business orchestration.
- Extract components when they have a meaningful semantic identity, independent behaviour/state, non-trivial layout, meaningful reuse, or the extraction materially improves readability/testability.
- Do not extract every trivial `Row`, `Padding`, `Text`, or one-line expression into its own file. Avoid arbitrary percentage thresholds for component extraction.
- Separate private screen widgets, feature-level reusable components, and application-wide design-system components.
- Every asynchronous UI flow must deliberately represent loading, success, error, and empty states where applicable. Provide recovery actions when useful; avoid blank screens, endless spinners, swallowed exceptions, and raw technical errors shown to users.

## 5. Design system and visual quality

- Do not ship uncustomised framework-default UI as the finished design. Framework widgets may be used as implementation primitives, but visible UI must follow the product's design system.
- Before designing a substantial screen, understand the product domain, users, platform conventions, comparable products, and the requested visual direction. Prefer coherent, domain-appropriate design over generic AI-generated dashboards/cards/gradients.
- Define semantic design tokens centrally: colour roles, typography, spacing, radii, elevation, borders, motion durations/curves, and common component dimensions.
- Derive component styling from the active theme/design tokens. Avoid hardcoded colour values, arbitrary font styles, and repeated magic dimensions inside feature widgets.
- Use Flutter's current theming mechanisms, including ThemeData and ThemeExtension where appropriate. Follow the current SDK's package/import conventions: do not assume older Material/Cupertino import patterns for a newly generated project, and do not migrate an existing project merely for stylistic consistency.
- Support light/dark themes when required by the product. Verify contrast, disabled/error/success states, and component states.
- Use `const` constructors when they are valid and improve clarity; do not contort code to force const.

## 6. Networking and data access

- Centralise Dio configuration: base URL, environment configuration, timeouts, interceptors, authentication handling, cancellation, error translation, and safe diagnostics.
- Features call repositories, not Dio directly. Avoid multiple uncoordinated HTTP clients.
- Map transport/server failures into typed or otherwise consistent application-level errors.
- Use bounded retries with exponential backoff/jitter only for eligible transient failures. Never blindly retry a non-idempotent operation such as a payment or order creation. Use server-supported idempotency keys where appropriate.
- Handle pagination, cancellation, request deduplication, and stale responses where the use case needs them.
- Stream large uploads/downloads rather than loading whole files into memory. Implement resumability only when the server protocol supports range requests, chunk sessions, tus, or an equivalent mechanism.
- Minimise payload size and unnecessary requests. Do not add caching without a clear freshness/invalidation policy.

## 7. Persistence, caching, and offline behaviour

- Decide per feature whether data is remote-first, cache-first, or genuinely offline-first. Do not force offline-first onto data that must be live or authoritative.
- For offline-first workflows, define the local source of truth, persistence schema, sync strategy, pending-write outbox, retries, idempotency, conflict resolution, cache invalidation, and visible sync status.
- Do not treat a cache as a database or silently overwrite user changes during sync.
- Keep storage implementation details behind repositories/data sources when replaceability and testing warrant it.

## 8. Immutability and state correctness

- Prefer immutable entities, DTOs, state objects, and collections exposed from state notifiers.
- Replace collections/objects rather than mutating values already held by UI/provider state.
- Use `copyWith`, sealed types, records, pattern matching, and other current Dart language features where they make code clearer.
- Avoid shared mutable globals and hidden side effects. Make state transitions and side effects explicit.

## 9. Security and privacy

- Never hardcode secrets, private keys, credentials, access tokens, or production-only configuration in source code or mobile app assets. Client-side configuration is extractable; secrets belong on trusted servers or secure secret-management systems.
- Store sensitive local credentials using suitable platform-backed secure storage; do not use ordinary preferences as a secret vault.
- Apply least privilege to permissions and platform capabilities. Request permissions just in time and explain why they are needed.
- Validate untrusted input at boundaries, including deep links, intents, files, API payloads, and user input.
- Backend authorisation is authoritative. Do not rely on client-side role/permission checks for security.
- Use TLS. Consider certificate pinning only after evaluating the threat model, certificate rotation, and operational recovery requirements.
- Never log passwords, tokens, payment credentials, full sensitive payloads, or unnecessary personal data. Redact secrets in request/response diagnostics and crash telemetry.
- Do not expose stack traces, internal hostnames, SQL errors, or raw server exceptions to end users.

## 10. Logging, analytics, and auditability

Keep these concerns separate:
- Diagnostic logging: developer troubleshooting.
- Crash reporting: uncaught exceptions, fatal errors, stack traces.
- Analytics: privacy-conscious product usage measurement.
- Audit events: security/business evidence, generally persisted by the backend for authoritative operations.

Use a small logging abstraction with replaceable sinks. In production, use configured telemetry when appropriate; otherwise use bounded local diagnostic logs with maximum file size, file count, total storage, and age-based retention. Do not record every tap by default. Log meaningful state transitions and failures without sensitive data. Local logs are not a substitute for server audit trails.

## 11. Testing and verification

- Tests are required for new behaviour, bug fixes, business rules, parsing, state transitions, repositories, and important UI interactions. Use TDD where it improves clarity: reproduce/define behaviour, write a failing test, implement, then verify.
- Use unit tests for business/data logic, widget tests for visible interaction/state, and integration tests for critical end-to-end flows when feasible.
- Mockito is the preferred mock library when a mock is needed; do not mock every dependency mechanically. Use fakes for simple deterministic collaborators.
- Test loading, success, empty, error, retry, cancellation, and offline paths when relevant.
- Run `dart format`, `flutter analyze`, and the relevant `flutter test` suite after changes. Run full tests/builds when scope and environment allow.
- Do not claim tests passed unless they were actually run. If baseline tests already fail, identify pre-existing failures separately from regressions.
- Do not delete, weaken, or skip tests merely to obtain a green result. Tests and implementation must agree with the intended product behaviour.

## 12. Accessibility, responsive design, and localisation

- Build for the target platforms and screen classes declared by the project; do not assume one phone size.
- Use flexible constraints, scrolling, safe areas, and adaptive layouts instead of fragile fixed positioning.
- Support screen readers with meaningful semantics/labels, keyboard and focus navigation where relevant, scalable text, adequate contrast, and usable touch targets.
- Respect system text scaling, display insets, orientation, and platform interaction expectations.
- Do not hardcode user-facing strings in widgets. Use Flutter localisation (`gen-l10n`/ARB) when the app needs localisation or is likely to grow beyond one locale.
- Format dates, numbers, currencies, plurals, and time zones using locale-aware APIs and explicit business rules. Do not assume every user/device uses the same currency or time zone.

## 13. Lifecycle and performance

- Dispose controllers, focus nodes, animation controllers, streams, timers, and other owned resources. Cancel work when its owner is disposed or the result is no longer relevant.
- Use Riverpod lifecycle hooks such as `ref.onDispose` appropriately. Guard against duplicate subscriptions, stale async results, and updates after disposal.
- Use lazy list/grid builders for large collections, paginate large datasets, and size/cache images sensibly.
- Move genuinely expensive computation off the UI isolate when profiling or workload justifies it. Avoid premature optimisation; use Flutter DevTools and measurements to identify bottlenecks.
- Consider memory, battery, network, startup time, and background execution constraints on supported platforms.

## 14. Configuration, dependencies, and maintainability

- Separate development, staging, and production configuration. Validate required configuration at startup and make the active environment observable in non-production builds.
- Keep credentials out of committed environment files. Provide safe examples such as `.env.example` without real secrets.
- Before adding a dependency, check whether the SDK already provides the capability, then inspect maintenance, release cadence, adoption, platform support, SDK compatibility, licence, transitive dependencies, and known security issues.
- Prefer stable, maintained pub.dev packages. Avoid abandoned packages, prereleases, arbitrary Git branches, and redundant wrappers unless explicitly justified.
- Do not upgrade unrelated dependencies or regenerate lockfiles without need. Keep `pubspec.lock` committed for applications.
- Use clear names, focused classes/functions, and explicit error paths. Avoid magic numbers/strings and giant catch-all utility files.
- Comments should explain non-obvious decisions/business rules, not restate the code. Document complex integrations and significant architectural decisions.

## 15. Delivery checklist

Before calling Flutter work complete, verify as appropriate:

1. The implementation fits the existing architecture and product requirements.
2. No secrets or sensitive data are exposed.
3. UI follows the design system and handles loading/error/empty/success states.
4. Responsive, accessibility, lifecycle, and offline behaviour have been considered.
5. Tests cover the new or changed behaviour.
6. Formatting, static analysis, and relevant tests were run and results reported accurately.
7. Added dependencies and architectural abstractions are justified.
8. The final response lists meaningful changes, checks actually run, and any remaining limitations.
