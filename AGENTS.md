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
