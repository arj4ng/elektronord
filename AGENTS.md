# ElektroNord development

- Preserve ElektroNord wordmark and modular branding. Keep product categories open.
- Design mobile first. Support responsive desktop, keyboard access and touch.
- Ship German and Persian together. Full RTL, logical CSS, isolated identifiers. Put all interface copy in locale files.
- Keep vanilla ES modules separated by responsibility. No frameworks or marketplace integrations without approval. No unrequested dependencies.
- No fictional production data. No destructive migrations. Use IndexedDB for records and attachments.
- Verify work before declaring any phase complete. Update documentation and roadmap after each phase. Wait for authorization before starting later phases.
- Deploy as a static GitHub Pages project site with relative paths. No backend, external APIs, authentication or mandatory build. Do not publish without authorization.
- Business data stays on device; never commit records or backup exports. Explain eviction and external backup needs in both languages.
- Every new entity and attachment must support validated, transaction-safe backup and restore when introduced. Never silently omit binary data. Preserve database data during updates; migrations remain non-destructive.
- Version the service-worker shell cache and update its complete local asset list with every shell change. Test offline startup and updates under a repository subdirectory.

- Test backup failure recovery, offline subdirectory updates and migration safety before every relevant release. See ROADMAP.md.
- Keep mobile workflows content-first: compact headers and summaries, progressive disclosure, accessible controls and clear focus. Apply shared patterns consistently in both languages and themes.
- Never create Git commits without explicit user authorization. Never push to a remote repository without explicit user authorization.
- Never automatically publish or deploy changes. Never force-push.
- Leave implemented and verified changes in the working tree. Report changed files, verification results and release readiness. Read-only Git inspection is permitted.
- Use a compact contextual form header on mobile, hide primary navigation while editing, and ensure all fields remain reachable without action-bar overlap.

## Browser regression tests

- Application has no package manifest or production build. Keep browser tooling test-only and outside the app runtime.
- Browser scripts require `playwright-core` and stable Google Chrome. On this workstation, `playwright-core` 1.64.1 is installed at `/Users/arjangkhademi/Documents/Memora/Lebenslauf/node_modules`; the earlier “missing” error happened because `NODE_PATH` was unset. Use `NODE_PATH=/Users/arjangkhademi/Documents/Memora/Lebenslauf/node_modules` for each browser test command. Do not add a production dependency or app build step.
- Start the static project server in the repo root: `python3 -m http.server 8097 --bind 127.0.0.1`.
- In another terminal, run suites individually with the prefix above: `node tests/pallet-browser.cjs`, `node tests/pallet-workflow-browser.cjs`, `node tests/migration-browser.cjs`, `node tests/browser.cjs`, `node tests/form-browser.cjs`. `tests/updates-browser.cjs` creates its own temporary subdirectory server and isolated test copy; it does not need the port 8097 server.
- Browser scripts launch `chromium` with `channel: 'chrome'`; install Google Chrome if Playwright reports that channel unavailable. Tests use disposable browser contexts and temporary site copies. Keep generated screenshots and business records out of Git.
- Core tests remain `node --test tests/core.mjs` and need no browser dependency.

## UI verification for all modules

- Approved UI patterns are the visual source of truth, including sales, expenses and financial modules. Reuse shared components.
- Inspect rendered mobile and desktop layouts in representative empty and populated states before completion.
- Functional tests do not establish visual quality. Never claim completion while required visual verification remains outstanding.

- Follow [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md). Reuse shared components before creating new ones; improve shared patterns globally where appropriate.
- Avoid duplicated module-specific styling. Preserve localization, responsive behavior and consistent interactions. Inspect actual rendered UI before declaring completion.
- Phase 4 regression: run `NODE_PATH=/Users/arjangkhademi/Documents/Memora/Lebenslauf/node_modules node tests/finance-browser.cjs` with the 8097 server. It uses disposable browser data and covers sale stock transactions, oversell rejection, edit reconciliation, exactly-once cancellation, expense receipt backup and deletion guards. `tests/finance-visual.cjs` captures disposable UI states under `/tmp/elektronord-phase4-shots` for visual review. Bump `sw.js` cache ID and update its full asset list when shell assets change.

- New operational modules must reuse approved Paletten/Lager shared collection, detail and form layouts and `collectionEmpty` for empty, filtered and archived states. Verify rendered mobile and desktop layouts in both languages.

- Reuse shared form components and interaction patterns for all new and changed forms. Extend existing shared components before introducing alternatives.

- Use existing ElektroNord SVG icons for interface icons; never substitute Unicode glyphs. Reuse shared components, geometry and interaction states.
- Separate localized presentation from stored values. Visually inspect new components in rendered mobile and desktop layouts, both languages and themes. Functional tests alone do not establish visual acceptance.

- Phase 4.3.4 uses shared fields and selectors across operational forms and filters. Preserve stable values, native validation, `setComponentValue()` synchronization and view cleanup. Keep native photo, receipt and backup file inputs.
