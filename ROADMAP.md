# ElektroNord roadmap

## 1 · Application foundation

Branding, responsive shell, navigation, empty states, themes, German/Persian, RTL, settings, IndexedDB adapter and manifest. Phase 1 browser verification documented in prior project history. Physical devices and assistive technology remain unverified.

## 1.5 · Deployment, PWA and data protection — implementation in progress

Static project-site paths, service worker, installation guidance, storage estimates and persistence request, versioned database export and atomic restore, backup reminders and privacy guidance. Chrome verified subdirectory loading, service-worker control, offline reload, isolated database round-trip, invalid and unsupported backups, transaction rollback and preservation after failure. Four Node tests pass. Complete UI export/import, update, responsive, cross-browser and physical-device verification before calling this phase complete. Backup currently excludes localStorage preferences. See README for current limitations.

## Planned only

Every business phase must implement and test backup and restore for each new entity and attachment immediately, with stable UUIDs, timestamps, revisions and deletion tracking where required.

2. Pallet management.
3. Product inventory.
4. Sales and expenses.
5. Financial intelligence, after requirements confirmation.
6. Product handling tools and photographs, with binary backup support.
7. Accounting exports and integrity validation; manual merge design and conflict handling.
8. Production readiness, cross-browser accessibility and performance.
9. Real-world feedback.
