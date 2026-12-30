# ElektroNord Manager

Local-first, category-neutral business application. German and Persian; no backend, accounts or automatic sync. Phase 1.5 adds offline shell and database backup. Phase 2 adds local pallet management and photograph backup. Phase 3 adds product inventory and inspection. Phase 3 update-safety checks cover unsaved product entry/editing, photo processing, save-and-add, backup export/restore, and preservation of records, photos and preferences. Chrome results and remaining physical-device checks are in ROADMAP.md.

## Local development

Run `python3 -m http.server 8071 --bind 127.0.0.1` in the project directory. Open `http://127.0.0.1:8071/`. HTTP is required for modules and service workers. No install or build step.

## Manual release workflow

The project owner reviews changes and manually manages commits, pushes and deployments. Agents must not commit or push without explicit authorization, publish automatically, or force-push. Never commit business data, backup exports or screenshots. After changing shell assets, update the version and complete asset list in `sw.js`. The existing GitHub Pages project-site path remains unchanged.

## Installation and use

- iPhone: open the site in Safari → Share → Add to Home Screen. Open from the Home Screen.
- Android: open in Chrome and use the install prompt when available, or Chrome menu → Install app/Add to Home screen.
- Desktop: use a current browser; where supported use its install control. Each browser profile and device has its own database. Transfer via backup and restore.
- Visit online once and let the service worker install before going offline. Cached shell, languages, fonts and icons then support offline startup. When open, the app checks for updates on startup, when visible or online again, and periodically while visible. A complete new shell is prepared before activation. Cooperating windows defer activation during unsaved edits, database activity, photo processing and backups; they reload when safe and keep their route and local data. A short localized notice confirms the update. A closed Android PWA does not update immediately in the background. The first transition from the old Phase 2 version may wait until all old tabs are closed, because those tabs cannot participate in the safety handshake. Unresponsive windows or browsers without `inert` support can delay later updates too; closing those windows allows activation. Browser or process interruption is not a guarantee of transactional preferences or a substitute for backups.

## Data and backups

Data stays in IndexedDB on this device; GitHub receives only deployed application files. Browser data deletion or eviction can permanently remove records. Persistent storage is a request, not a guarantee. Keep regular external backups; they may contain sensitive information. Export initiation does not guarantee safe external storage.

In Settings → Datensicherung / پشتیبان‌گیری select export and save the JSON externally. For restore, select a backup, inspect its preview, then confirm replacement. All database stores are replaced in one IndexedDB transaction. Invalid or incompatible format/schema versions are rejected. Export date, schema version and per-store counts are included. Backup reminder is in-app only, defaults to weekly and appears only when business records exist. No push scheduling.

Phase 2 adds a pallet store and stores a compressed image as a data URL within each pallet. Backup format v2 includes pallets, images and language, theme, reminder and last-export preferences. Version 1 backups remain supported. IndexedDB replacement uses one transaction; preference writes use compensating rollback because localStorage cannot join that transaction. A browser or device interruption between those operations can leave preferences and records from different backups. Simulated failure, update and offline checks passed in isolated Chrome; physical devices and other browsers remain unverified. Other non-JSON values are not supported. The browser download dialog supplies saving and sharing where supported; no direct native share action exists. Physical-device installation and browser eviction behavior require device testing.

## Development and verification

Run `node --test tests/core.mjs`. Optional browser suite: serve on port 8071 and run `node tests/browser.cjs` with `playwright-core` available via `NODE_PATH` and Chrome installed. Use isolated browser profiles and test databases, never fictional production records. IndexedDB migrations in `js/core/storage.js` are append-only. Every future entity must enter backup and restore immediately, including attachment encoding, validation and tests. Future records need UUID, creation and modification timestamps, revision and deletion tracking where needed. For manual merging match UUIDs, import unknown records, avoid duplicates, preserve deletions, detect conflicting edits, never silently overwrite conflicting financial records and validate pallet/product/sale/expense relationships. No merge UI exists yet.

Phase 2 adds pallet creation, editing, search, filters, status, archiving, deletion and a compressed photograph. See ROADMAP.md for verification scope and outstanding device tests.

Pallet overview supports live search, status and sort filters, archive tabs and responsive record cards. The editor keeps optional fields under additional information. See ROADMAP.md for verification scope and remaining device checks.

Pallet browser checks: serve the project on port 8097; with `playwright-core` available via `NODE_PATH` and Chrome installed, run `node tests/pallet-browser.cjs`, `node tests/pallet-workflow-browser.cjs`, `node tests/migration-browser.cjs`, and `node tests/browser.cjs`. Use isolated profiles.

Phase 2.1 uses a contextual mobile form header, hides primary navigation while editing, and keeps save actions in normal document flow to avoid covering fields. Automated update checks use the repository subdirectory in isolated Chrome tests: `NODE_PATH=… node tests/updates-browser.cjs`. For form checks, serve on port 8097 and run `NODE_PATH=… node tests/form-browser.cjs`. Physical Android keyboard behavior and other browsers remain unverified.

Phase 2.2 adds shrinkable native date controls for WebKit grids, a reusable localized image picker, locale-formatted EUR fields with comma/period/Persian decimal separators and Persian/Latin digit input, and a Settings update check. The shell cache and Settings version share identifier 0.3.0; the cache includes the camera icon. Image removal stays staged in the form until save; cancel leaves stored image unchanged. Chrome regression suites cover photo backup round-trip, photo replacement/removal, migration, update safety, form reachability, and 320–1440 px responsive layouts across German/Persian and light/dark. The test-only Playwright setup is documented in AGENTS.md. Actual iOS/WebKit and physical-device checks remain outstanding.

## Phase 3 · Product inventory

Schema 3 adds the products store. Product records carry generated PROD identifiers, separate condition, inspection and listing states, integer-cent asking prices, optional pallet references and compressed photo arrays. Backup format v3 includes products and photos, validates SKU and product-to-pallet references, and imports legacy v1 and v2 backups. Pallet deletion is blocked when products reference it. Product records remain local.

Inventory provides product creation and editing, archive/restore/delete, active and archived views, search, pallet/condition/inspection/listing filters and creation/name/price sorting. Photos are compressed locally and stored once per product record. Physical phone camera behavior, iOS/WebKit, and interruption testing during photo processing remain outstanding.

Phase 3.1 inventory UI corrections remain in progress. The test-only `tests/inventory-layout-browser.cjs` checks empty-result width, form structure, action sizing and overflow. Full visual and release verification remains outstanding; see ROADMAP.md.

Shared UI patterns and developer guidance are documented in [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md). Browser-only checks include `tests/shared-ui-browser.cjs` and `tests/product-photo-browser.cjs`, using the test-only Playwright setup in AGENTS.md.
