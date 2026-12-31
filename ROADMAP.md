# ElektroNord roadmap

## 1 · Application foundation

Branding, responsive shell, navigation, empty states, themes, German/Persian, RTL, settings, IndexedDB adapter and manifest. Phase 1 browser verification documented in prior project history. Physical devices and assistive technology remain unverified.

## 1.5 · Deployment, PWA and data protection — implementation in progress

Static project-site paths, service worker, installation guidance, storage estimates and persistence request, versioned database export and atomic restore, backup reminders and privacy guidance. Chrome verified subdirectory loading, service-worker control, offline reload, isolated database round-trip, invalid and unsupported backups, transaction rollback and preservation after failure. Four Node tests pass. Complete UI export/import, update, responsive, cross-browser and physical-device verification before calling this phase complete. Backup v2 now includes relevant localStorage preferences; cross-storage interruption remains a limitation. See README for current limitations.

## Future phases only

Every future business phase must implement and test backup and restore for each new entity and attachment immediately, with stable UUIDs, timestamps, revisions and deletion tracking where required.

5. Financial intelligence, after requirements confirmation.
6. Product handling tools and photographs, with binary backup support.
7. Accounting exports and integrity validation; manual merge design and conflict handling.
8. Production readiness, cross-browser accessibility and performance.
9. Real-world feedback.

## 2 · Pallet management — implemented, browser verified

Pallet store, interface, compressed photo, dashboard and version 2 backup are implemented in the working tree. Six Node tests pass. Isolated Chrome exercised create, edit, reload and a programmatic backup/restore with photo. Isolated Chrome also verified migration from version 1, legacy restore and rejection of an invalid count without record loss. Responsive screenshots were captured and reviewed as contact sheets, with selected individual views inspected. Isolated tests also covered transaction failure rollback, preference-write failure, offline create/edit/delete, update notification and database preservation. Physical-device and broader cross-browser verification remain outstanding. Restore cannot atomically combine localStorage preferences with IndexedDB: interruption can leave mismatched preferences.

### UI refinement verification

The pallet overview now has live search, a modal filter sheet, archive tabs and compact cards. Forms use progressive disclosure and details use grouped panels. Isolated Chrome tested search focus and no horizontal page overflow across 320, 390, 430, 768 and 1440 px in both languages and themes. Screenshots of overview, empty state and filter were captured at those combinations; selected screenshots and mobile form and desktop detail were visually inspected. Isolated subdirectory tests exercised injected IndexedDB and preference failures, offline creation and reload, service-worker update prompt and database preservation. UI export and restore with a photograph, offline edit/delete, status, archive/restore and photo replacement/removal were also exercised. Contact sheets covered the required views, languages, themes and widths; representative screenshots were inspected individually. Android and other browsers remain unverified.

## 2.2 · Physical mobile UI fixes — implementation in working tree, verification pending

Added WebKit date input shrink constraints at grid and control levels; localized image picker with staged removal; locale-aware EUR defaults and blur formatting; Settings version 0.2.0 and manual update check; matching service-worker shell cache identifier plus camera icon. Restored test resolution through existing `NODE_PATH` convention: Playwright 1.64.1 in the sibling workspace was present, but `NODE_PATH` was unset. Six browser suites pass in Chrome: pallet CRUD/photo backup round-trip, photo replacement/removal workflow, migration/invalid-backup preservation, responsive form reachability and overflow at 320/375/390/430/768/1440 px in both languages and themes, general browser flow, and automatic update safety including unsaved edits, restore operation, offline startup, failed asset install, and data preservation. Six core tests and syntax/locale checks pass. Persians’ `٫` decimal separator was a concrete regression found by update testing; parser now accepts it and core coverage includes it. Actual iOS/WebKit and physical-device checks remain pending. Do not start Phase 3 until authorized.

## 2.1 · Mobile editing and automatic updates — implemented, isolated Chrome verified

Mobile creation and editing use a contextual header without bottom navigation; form actions stay in document flow. The shell checks for updates at startup, resume, reconnection and every 30 minutes while visible. New shells are fully cached before activation. Unsaved changes and tracked operations defer activation; participating tabs acknowledge a temporary interaction freeze before the new worker claims them. An unresponsive or legacy tab delays activation. Initial transition from Phase 2 may require closing old tabs. No database is cleared by an update. Browser shutdown, forced termination and the inherent separation between IndexedDB and localStorage remain limitations.

Isolated Chrome covered startup and dashboard/detail updates, save and discard deferral, an active restore transaction, unresponsive/multiple clients, failed asset installation and retry, offline startup, reconnection, route and data/photo/preference preservation, and reload-loop guard under a repository subdirectory. A separate legacy-version check retained an unsaved old form until old tabs closed. Form screenshots and reachability checks cover 320, 375, 390, 430, 768 and 1440 px, both languages and themes; representative views were visually inspected. Actual Android keyboard behavior, other browsers, forced browser termination during activation, and prolonged background suspension remain unverified. Changes remain in the working tree for owner review and manual release.

## 3 · Product inventory and inspection — implementation complete, isolated Chrome verified; manual acceptance pending

Schema 3 appends a products object store and leaves settings/pallets intact. Backup v3 includes products and photo data, validates records, unique IDs/SKUs, and pallet references, and remains compatible with backup v1 and v2. Inventory supports generated SKU, barcode strings, condition/inspection/listing separation, quantity, cents pricing, local compressed multiple photos, search, filters, sorting, active/archive views, product detail/edit/archive/restore/delete, and pallet association. Pallet details show linked counts, quantities and potential gross sales value; referenced pallets cannot be deleted.

Verified: all core and browser suites pass, including pallet CRUD/workflow, v1 and populated v2 migration, responsive navigation, contextual form reachability, product create/edit/archive, photo add/replace/primary/remove, Persian price, v3 backup validation and restore, and update safety. Update regression covers unsaved product registration and editing, photo processing, save-and-add, backup export and restore transactions, auto-activation after operations finish, plus record/photo/preference preservation under a repository subdirectory. Screenshots reviewed at representative mobile and desktop widths, German/Persian and dark theme. Manual Android, iOS/WebKit and additional-browser testing remain outstanding. Phase 3 is ready for owner manual acceptance; deploy only after that acceptance. No Phase 4 work started.

## 3.1 · Inventory UI correction — complete, verified

Corrected inventory empty-result nesting and form navigation, field grouping, actions and photo picker rendering. Chrome structural checks cover 320–1440 px; populated product/photo/detail states were inspected in representative mobile and desktop layouts, German/Persian and dark theme. No release blocker remains.

## 3.2 · Shared UI foundation — focused completion verified

Desktop header alignment, shared quantity stepper and photo compression, common price parsing, product detail panels and mobile detail wrapping remain preserved. Focused fixes aligned picker formats, processing feedback, selection/replacement/removal behavior, accessible names and touch sizes; product archive now confirms before changing state. All suites pass. Review covered modified picker, stepper, dialog and form controls for names, keyboard access, focus, touch size, disabled state and RTL. No blocking findings remain. Physical Android, iOS/WebKit and additional-browser verification remain manual release follow-up. No Phase 4 work started.

## 4 · Sales and expense management — implemented, Chrome verified

Schema 4 adds sales and expenses with integer-cent amounts, stable IDs, timestamps, unique sale references and validated backup format v4. Legacy backup v1–v3 restore stays supported. Sale create/edit and inventory reconciliation run in one IndexedDB transaction with in-transaction stock reads. Backup validation cross-checks each product sold counter against active sale line quantities. Zero stock remains in inventory history. Cancellation restores once and keeps records; payment status does not mutate stock. Product and pallet deletion is blocked when historical sales or expenses reference them. Receipt photographs use existing compressed local image infrastructure and are included in backup/restore.

Sales overview totals active sale totals after discounts and including customer-paid shipping. Received and outstanding payments use paid and unpaid statuses. Pallet revenue adds item-line amounts before order-level discount/shipping; those adjustments remain sale-level and are not assigned to pallets. Pallet purchase and transport fields remain existing costs; associated expense records are separate and do not double count them. Expenses work with or without pallet and sale associations. Dashboard reports available stock, recorded sales revenue, paid and outstanding amounts, and active expense totals. No profitability, tax or VAT value is claimed.

Shared pallet and inventory collection, detail, form, dialog, currency and quantity components remain the UI basis. German and Persian screens use RTL and locale files. `tests/finance-browser.cjs` covers create, partial quantities, multi-line records, oversell rejection, edit reconciliation, cancellation, receipt round-trip and historical product delete guard. Chrome screenshot states were captured outside the app tree in `/tmp/elektronord-phase4-shots` and visually reviewed. Selected states: sales overview, multi-item sale form, expense detail and Persian desktop overview. Final Chrome verification: six core tests pass. Pallet CRUD/workflow, v1/v2 migration, general responsive flows, forms, update safety, product CRUD/photos, shared UI, inventory layout and finance transaction suites all pass. Update-safety suite covers unsaved sales and expenses plus receipt-image processing. Screenshots in `/tmp/elektronord-phase4-shots` include empty/populated lists, multi-product sale form, sale and expense details, filters, pallet and product detail integration, and Persian RTL dark desktop/mobile states. Physical devices, iOS/WebKit and non-Chrome browsers remain unverified.


## 4.1 · Instrument Dock and unified expenses — owner visual acceptance pending

Mobile navigation presents Dashboard, Pallets, Inventory, Sales, Expenses and Settings in a compact six-item Instrument Dock. Desktop keeps the full navigation rail. Expense overview adds read-only pallet purchase, transport and additional-cost rows sourced from existing pallet fields, including archived pallets; details link to the source pallet editor. Summary shows total cost, purchase, transport and other expenses; date/pallet/category filters scope totals and rows. These rows do not create expense records or duplicate stored values. Dashboard total includes pallet and active manual costs. Service worker shell cache advanced to v0.4.9. Verification: six core tests; all documented Chrome browser suites; focused Phase 4.1 test for archived costs, live pallet edits, filtering/search, source links, six direct routes and active states, 320/390px, Persian RTL and dark theme. Screenshots reviewed at `/tmp/elektronord-phase41-320-de.png`, `/tmp/elektronord-phase41-390-fa-dark.png` and `/tmp/elektronord-phase41-desktop.png`. Physical iOS/WebKit and Android remain unverified.

Corrective pass: owner rejected visual acceptance. Shared collection empty states, dock and localhost shell handling were revised; acceptance remains pending. Localhost uses network-first shell requests with offline fallback; production retains versioned cache-first behavior. No Phase 5 work authorized.

Owner correction: replace mobile Instrument Dock with five-destination floating navigation and header settings; balance four-metric summaries. Phase 4.1 remains pending owner visual acceptance.

Navigation refinement: five equal mobile columns, 56px floating surface and color-only selection. Phase 4.1 remains pending owner visual acceptance.

Language default changed to Persian for new installations; saved preferences and backup restore remain supported. Application and shell cache version: 0.4.14. Phase 4.1 remains pending owner visual acceptance.

Settings visual refinement groups personalization, data and backup, and application controls. Existing storage, restore and update behavior remains; Phase 4.1 owner acceptance is still pending.


## Remote Workspace

Phase 4.2 is postponed until further notice. Prototype modules, PeerJS asset, and isolated regression test are preserved in Git stash `wip: Phase 4.2 remote workspace experiment` for future continuation. The stash note records the interrupted mixed-file integration scope. No Phase 5 work started.


## 4.3 · Unified form components — started, incomplete

Audit found shared quantity and image-compression helpers but duplicated selection, photo and dialog implementations. Initial shared textarea resizing and form-control states added. Full component library, integration, showcase and visual verification remain outstanding. Not release ready.


### 4.3.1 · Showcase and core inputs — implemented, owner visual approval pending

Local-only `components.html` isolates examples from business storage. Shared field renderer covers text, textarea, numeric, EUR, search, barcode and SKU; quantity uses the existing stepper. The showcase supports German/Persian and light/dark. Chrome component interaction and responsive checks cover 320, 390 and 1440 px; screenshots are outside the repository. No existing business forms were migrated. Service worker uses shell v0.4.18. Core tests, focused component and form browser tests pass. Isolated update regressions pass in localhost and production-cache modes. Startup timeout traced to opening a second tab before the first could register its worker; test now opens it after initial control. A parallel run also missed a transient update toast; isolated reruns passed. Owner approval is required before subsequent stages.

### 4.3.2 · Selectors and calendar — implemented, owner visual approval pending

Showcase now includes a styled dropdown with optional clear, searchable entity picker, and Gregorian calendar with ISO values, month navigation, today and clear actions. Focused Chrome checks cover dismissal, search filtering, date selection and clearing, RTL, and responsive widths. No business form integration or storage changes. Screenshots: `/tmp/elektronord-43-selectors-desktop-fa.png`, `/tmp/elektronord-43-picker-mobile-fa.png`, `/tmp/elektronord-43-calendar-mobile-fa.png`.

### 4.3.3 · Photos, choices and dialogs — choices implemented; photos/dialogs pending

Showcase includes reusable single-choice cards and segmented controls with compact/grid examples. Photo selection and dialog patterns remain planned.

### 4.3.4 · Application integration — earlier plan

Integrate approved components across modules; verify workflows, storage, backup, updates and visual states. Requires separate authorization.

Phase 4.3 component review: shared selection controls and calendar received visual corrections. Owner visual acceptance remains pending; no business-form integration or later phase is authorized by this review.

Phase 4.3 selection refinement: shared search, spacing, focus and anchored positioning updated. Expanded-state regression covers four widths, both locales and themes. Owner visual acceptance remains pending.

### Phase 4.3.4 · Earlier partial integration

Pallet text and notes fields now reuse the shared field renderer and stylesheet. Shared component initialization exposes cleanup. Pallet status and date controls now use the shared form contract; entity picker is covered by an isolated contract test. At that point inventory, finance, settings and filters still used existing controls. The following update supersedes that snapshot.


### Phase 4.3.4 · Global component integration in working tree

Pallet, inventory, sales, expense, settings reminder, search and filter controls use shared fields and selectors. Photo, receipt and backup file inputs remain native. Existing settings choices reuse `choices()`. Isolated Chrome checks cover integrated inventory editing, multi-product sale editing and cancellation, expense editing, filter apply/reset, stock safety and backup compatibility. Owner acceptance, physical devices and other browsers remain pending.
