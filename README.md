# ElektroNord Manager

Local-first, category-neutral business application. German and Persian; no backend, accounts or automatic sync. Phase 1.5 adds offline shell and database backup. Business CRUD is not implemented.

## Local development

Run `python3 -m http.server 8071 --bind 127.0.0.1` in the project directory. Open `http://127.0.0.1:8071/`. HTTP is required for modules and service workers. No install or build step.

## GitHub Pages deployment

1. Create a repository only when authorized. Never commit business data or backups.
2. Copy project files to its default branch root and push them.
3. In repository Settings → Pages, select “Deploy from a branch”, the default branch and `/ (root)`, then save.
4. Open `https://USERNAME.github.io/REPOSITORY/` after Pages finishes deployment. Repository name and capitalization must match. HTTPS is required outside localhost.
5. After changing shell assets, increment `CACHE` in `sw.js` before deployment. Keep its asset list complete. Reload online and accept the update when prompted.

## Installation and use

- iPhone: open the site in Safari → Share → Add to Home Screen. Open from the Home Screen.
- Android: open in Chrome and use the install prompt when available, or Chrome menu → Install app/Add to Home screen.
- Desktop: use a current browser; where supported use its install control. Each browser profile and device has its own database. Transfer via backup and restore.
- Visit online once and let the service worker install before going offline. Cached shell, languages, fonts and icons then support offline startup. An update appears when a new worker is ready; select update to reload. Existing IndexedDB data is retained. Close and reopen other tabs if needed.

## Data and backups

Data stays in IndexedDB on this device; GitHub receives only deployed application files. Browser data deletion or eviction can permanently remove records. Persistent storage is a request, not a guarantee. Keep regular external backups; they may contain sensitive information. Export initiation does not guarantee safe external storage.

In Settings → Datensicherung / پشتیبان‌گیری select export and save the JSON externally. For restore, select a backup, inspect its preview, then confirm replacement. All database stores are replaced in one IndexedDB transaction. Invalid or incompatible format/schema versions are rejected. Export date, schema version and per-store counts are included. Backup reminder is in-app only, defaults to weekly and appears only when business records exist. No push scheduling.

Current limitations: the database contains only the settings store; language, theme, backup date and reminder preferences in localStorage are not included. Binary attachments and other non-JSON values are not supported: export fails instead of silently omitting them. Extend and test the format before adding attachments or business entities. The browser download dialog supplies saving and sharing where supported; no direct native share action exists. Physical-device installation and browser eviction behavior require device testing.

## Development and verification

Run `node --test tests/core.mjs`. Optional browser suite: serve on port 8071 and run `node tests/browser.cjs` with `playwright-core` available via `NODE_PATH` and Chrome installed. Use isolated browser profiles and test databases, never fictional production records. IndexedDB migrations in `js/core/storage.js` are append-only. Every future entity must enter backup and restore immediately, including attachment encoding, validation and tests. Future records need UUID, creation and modification timestamps, revision and deletion tracking where needed. For manual merging match UUIDs, import unknown records, avoid duplicates, preserve deletions, detect conflicting edits, never silently overwrite conflicting financial records and validate pallet/product/sale/expense relationships. No merge UI exists yet.
