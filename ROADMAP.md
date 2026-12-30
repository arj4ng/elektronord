# ElektroNord roadmap

## 1 · Application foundation

Branding, responsive shell, navigation, empty states, themes, German/Persian, RTL, settings, IndexedDB adapter and manifest. Phase 1 browser verification documented in prior project history. Physical devices and assistive technology remain unverified.

## 1.5 · Deployment, PWA and data protection — implementation in progress

Static project-site paths, service worker, installation guidance, storage estimates and persistence request, versioned database export and atomic restore, backup reminders and privacy guidance. Chrome verified subdirectory loading, service-worker control, offline reload, isolated database round-trip, invalid and unsupported backups, transaction rollback and preservation after failure. Four Node tests pass. Complete UI export/import, update, responsive, cross-browser and physical-device verification before calling this phase complete. Backup v2 now includes relevant localStorage preferences; cross-storage interruption remains a limitation. See README for current limitations.

## Planned only

Every business phase must implement and test backup and restore for each new entity and attachment immediately, with stable UUIDs, timestamps, revisions and deletion tracking where required.

3. Product inventory.
4. Sales and expenses.
5. Financial intelligence, after requirements confirmation.
6. Product handling tools and photographs, with binary backup support.
7. Accounting exports and integrity validation; manual merge design and conflict handling.
8. Production readiness, cross-browser accessibility and performance.
9. Real-world feedback.

## 2 · Pallet management — implemented, browser verified

Pallet store, interface, compressed photo, dashboard and version 2 backup are implemented in the working tree. Six Node tests pass. Isolated Chrome exercised create, edit, reload and a programmatic backup/restore with photo. Isolated Chrome also verified migration from version 1, legacy restore and rejection of an invalid count without record loss. Responsive screenshots were captured and reviewed as contact sheets, with selected individual views inspected. Isolated tests also covered transaction failure rollback, preference-write failure, offline create/edit/delete, update notification and database preservation. Physical-device and broader cross-browser verification remain outstanding. Restore cannot atomically combine localStorage preferences with IndexedDB: interruption can leave mismatched preferences.

### UI refinement verification

The pallet overview now has live search, a modal filter sheet, archive tabs and compact cards. Forms use progressive disclosure and details use grouped panels. Isolated Chrome tested search focus and no horizontal page overflow across 320, 390, 430, 768 and 1440 px in both languages and themes. Screenshots of overview, empty state and filter were captured at those combinations; selected screenshots and mobile form and desktop detail were visually inspected. Isolated subdirectory tests exercised injected IndexedDB and preference failures, offline creation and reload, service-worker update prompt and database preservation. UI export and restore with a photograph, offline edit/delete, status, archive/restore and photo replacement/removal were also exercised. Contact sheets covered the required views, languages, themes and widths; representative screenshots were inspected individually. Android and other browsers remain unverified.
