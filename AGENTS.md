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
