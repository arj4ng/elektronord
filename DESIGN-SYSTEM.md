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

Settings use `.settings-grouped`, `.settings-card` and compact `.settings-row` patterns. Keep warnings accessible, preserve backup previews and confirmation, and use existing tiles and tokens in both directions.


## Form controls · Phase 4.3 work in progress

Use the existing shared `quantityStepper` and `compressPhoto` helpers. Shared fields, selectors and Gregorian calendar apply across business forms and filters. Native backing controls retain form validation and stable stored values. Photo controls remain unchanged; the local showcase remains the component reference.


### Core input preview (4.3.1)

Open `http://127.0.0.1:8097/components.html` for the isolated localhost-only preview. `field()` in `js/components/fields.js` renders escaped, uniquely identified text, textarea, numeric, currency, search, barcode and SKU controls, including label, required, helper, error and disabled states. `initFields()` enables textarea growth, EUR formatting on blur via the established integer-cent parser, and search clearing with focus return. Use `quantityStepper()` and `initQuantitySteppers()` from `ui.js` for quantity. Shared styles live in `css/fields.css` and `css/selection.css`; the preview also uses `css/components.css`. Numeric controls use text inputs with mobile input modes so Persian digits and identifier zeros remain intact. Supply localized copy and stable unique IDs. Currency values remain strings while editing and must be parsed with `parseCents` when saving.


### Selectors, calendar and choices (4.3.2–4.3.3)

`fields.js` exports `dropdown`, `entityPicker`, `calendarPicker`, `visualOptions`, `segmentedControl` and `initShowcaseControls`. The local preview now includes keyboard-dismissible dropdowns, a searchable responsive entity picker, Gregorian calendar with ISO date entry, radio-style cards and segmented controls. Picker rows filter in place; examples stay isolated from business storage. All visible copy comes from German/Persian showcase locale dictionaries. Desktop uses popovers; mobile entity picker uses a bottom sheet. `http://127.0.0.1:8097/components.html` remains local-only.

### Shared component acceptance

Reuse shared components and existing ElektroNord SVG icons; Unicode glyphs must not substitute interface icons. Keep stored values (including ISO dates) separate from localized presentation. Apply consistent heights, spacing, radii, icon geometry and hover, pressed, focus, selected and disabled states. Inspect actual rendered closed and expanded states on mobile and desktop, in German and Persian and both themes. Functional tests alone do not establish visual acceptance.

Selection popovers use shared spacing and focus tokens. Keep option icons and checkmarks aligned, show one optional-clear mechanism, and reuse the shared search control. Reposition anchored panels on scroll and resize; keep panels inside the viewport and internally scrollable. Verify long labels, empty results and disabled options at 320, 390, 768 and 1440 pixels in both languages and themes.

### Phase 4.3.4 · Application integration

The pallet editor's plain text and notes fields use `field()` and the shared `css/fields.css`; their existing names and values remain form controls. `initFields()` and `initShowcaseControls()` return cleanup callbacks. Business forms and filters use shared fields, selection controls and calendars. Named native controls serialize stable values; `setComponentValue()` dispatches input and change, and view cleanup disposes listeners and closes overlays. File inputs remain native for photos, receipts and backups.

Phase 4.3.4 integration uses searchable entity pickers for pallet and product relationships, shared currency and quantity fields for financial inputs, and shared search and filter controls. Existing settings choices remain shared `choices()` controls. Review representative forms in both locales and themes before release.
