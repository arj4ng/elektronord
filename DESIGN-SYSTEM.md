# ElektroNord UI foundation

Use existing patterns before adding module-specific styling. Keep German and Persian copy in locale files, use logical CSS and check RTL, keyboard and touch behavior.

- Shell: `main`, `header`, `.tools`, navigation and `.form-shell` in `css/layout.css`. Editing hides mobile navigation; actions remain in document flow.
- Collections: `.pallet-overview`, `.overview-title`, `.pallet-summary`, `.search-toolbar`, `.pallet-tabs`, `.pallet-list`, `.pallet-card` and `.pallet-empty`. Put empty states outside the grid.
- Detail: `.pallet-detail`, `.text-back`, `.detail-heading`, `.detail-actions`, `.action-menu` and `.detail-panel`.
- Forms: `.pallet-form`, `.form-intro`, `.form-section`, `.form-grid`, `.form-extra`, `.currency-field` and `.pallet-actions.form-actions`. Monetary values use `parseCents`; store integer cents.
- Quantity: `quantityStepper` and `initQuantitySteppers` in `js/components/ui.js`. Configure limits, step and localized accessible labels; use only for integer quantities.
- Photographs: `.photo-picker`, `.photo-empty` and `.photo-controls`; `compressPhoto` in `js/components/ui.js`. Keep staged changes and backup coverage for each entity. Use same accepted formats, visible processing status, 44px action targets and localized accessible labels for single and multiple-photo pickers. File-picker cancellation leaves staged photos unchanged.
- Dialogs: native `dialog` with `.filter-dialog`, `.dialog-heading` and `.filter-actions`; preserve focus and keyboard dismissal. Destructive confirmations use localized native confirmation prompts. Confirm archive and permanent deletion consistently; preserve cancel as the safe default.
- Buttons: `.primary` for primary actions; bordered controls for secondary actions; `.danger` for destructive actions. `:focus-visible`, touch size and reduced motion are global.
- Colors, typography, touch size and motion: custom properties in `css/base.css`. Reuse tokens before introducing new ones.

Inspect rendered, representative mobile and desktop states in both directions and themes. Automated tests do not establish visual quality. Keep screenshots and test records outside production assets and the user's data.

## Sales and expenses

Finance collections reuse the pallet overview, summary, toolbar, tabs, cards, empty state and filter-dialog patterns. Registration reuses `.pallet-form`, form sections, progressive details, currency fields, shared quantity stepper and normal-flow actions. Expense receipt photos use `.photo-picker`, `.photo-empty` and shared compression. Keep sales and expenses inside these patterns; preserve short mobile headers, RTL flow and localized labels.
Date range inputs in collection filters reuse the same 44px field height, borders, background and focus tokens as shared form controls.


### Phase 4.1 · Mobile navigation and unified expenses

Mobile navigation uses one floating surface with five fully labeled destinations with selection shown by brand-blue icon and label. Settings opens from the mobile header. Desktop keeps the full labeled rail. Four-metric summaries use a 2×2 grid until the desktop breakpoint, then four columns. Expenses combine manually entered records with read-only pallet purchase, transport and additional-cost rows; opening a pallet cost links back to its source pallet editor. Archived pallet costs remain visible. Date and pallet filters scope all four summary values. Summary separates purchase, transport and other expenses while total includes each source once.

- New operational modules must reuse approved Paletten/Lager shared collection, detail and form layouts and `collectionEmpty` for empty, filtered and archived states. Verify rendered mobile and desktop layouts in both languages.
