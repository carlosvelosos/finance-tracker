# FINKER — Implementation-Ready UI Blueprint

**Version:** 1.0  
**Date:** 2026-06-26  
**Based on:** REQUIREMENTS_SPECIFICATION.md v1.0 + UI Blueprint v1.0  
**Status:** Ready for sprint planning

---

## How to Use This Document

| Section                           | Audience                 | Purpose                                              |
| --------------------------------- | ------------------------ | ---------------------------------------------------- |
| Part 1 — User Stories per Page    | Product Owner / Dev Team | Sprint ticket source, acceptance criteria checklists |
| Part 2 — Component-to-Page Matrix | Frontend team            | Design system scope and reuse planning               |
| Part 3 — Build Sequence           | Engineering Lead         | MVP scope gating and phase 2 backlog                 |

Every page carries its APP-ID from the Blueprint (APP-001 to APP-120, MOD-201+, WIZ-301+).  
Every requirement reference maps back to the SRS (FR-01 through FR-17 and NFR sections).

---

# Part 1 — User Stories and Acceptance Criteria per Page

> **Checkbox format:** `- [ ]` = must pass before page is shippable. Items marked `[OPT]` are optional enhancements.

---

## APP-001 — Landing Page

**FR reference:** FR-01 (unauthenticated visitor context)  
**Build phase:** MVP

**User Stories**

- As a visitor, I can read what FINKER does so I can decide whether to sign in.
- As a visitor, I can start the Google OAuth flow from the landing page.

**Acceptance Criteria**

- [ ] Hero section renders with product name, tagline, and a single "Sign in with Google" CTA.
- [ ] Feature summary blocks list at minimum: multi-bank support, duplicate detection, category learning, analytics.
- [ ] Privacy/trust statement is visible (no third-party data sharing).
- [ ] Footer contains link to APP-004 contact page.
- [ ] "Sign in with Google" navigates to APP-002.
- [ ] Page renders correctly in light and dark mode.
- [ ] All images have descriptive alt text.
- [ ] Page passes WCAG AA contrast ratio on all text and interactive elements.
- [ ] [OPT] Supported banks are listed with country flag icons.
- [ ] [OPT] FAQ accordion section is visible.

---

## APP-002 — Sign In Gateway

**FR reference:** FR-01  
**Build phase:** MVP

**User Stories**

- As a visitor, I can sign in with Google so I gain access to my financial data.
- As a visitor arriving from a session expiry redirect, I see a message explaining my session ended.

**Acceptance Criteria**

- [ ] Page displays only Google OAuth as sign-in option; no other providers rendered.
- [ ] Auth provider button is keyboard accessible with visible focus ring.
- [ ] Submitting Google OAuth redirects to APP-101 on success.
- [ ] Redirect destination is preserved in state before OAuth so deep links survive login.
- [ ] If user is already signed in and authorized, they are redirected to APP-101 immediately.
- [ ] If user is already signed in but unauthorized, they are redirected to APP-003 immediately.
- [ ] OAuth errors display a human-readable inline alert.
- [ ] Popup-blocked scenario shows an alternative redirect-based sign-in fallback message.
- [ ] Loading state shows a spinner after provider button is clicked.

---

## APP-003 — Unauthorized Access

**FR reference:** FR-01  
**Build phase:** MVP

**User Stories**

- As a signed-in but unauthorized user, I see my email so I know which account triggered the rejection.
- As an unauthorized user, I can switch accounts without being stuck.
- As an unauthorized user, I can navigate to request access or return to the landing page.

**Acceptance Criteria**

- [ ] Page displays the signed-in Google email address.
- [ ] "Switch Account" button signs out the current session and redirects to APP-002.
- [ ] "Request Access" button navigates to APP-004.
- [ ] "Return Home" button navigates to APP-001.
- [ ] Page is accessible without authentication (no auth guard on this route).
- [ ] All three actions are keyboard accessible.
- [ ] Status is communicated with text, not color alone (e.g. icon + label "Not Authorized").

---

## APP-004 — Request Access / Contact

**FR reference:** FR-01  
**Build phase:** MVP

**User Stories**

- As an unauthorized user, I can submit a message to the owner to request access.

**Acceptance Criteria**

- [ ] Form requires email address and optional message.
- [ ] Email field validates format on blur.
- [ ] Submit button is disabled until email is valid.
- [ ] Successful submission shows a success toast or inline confirmation.
- [ ] Failed submission shows an error alert with retry action.
- [ ] Page is accessible without authentication.

---

## APP-101 — Welcome Launchpad

**FR reference:** FR-02  
**Build phase:** MVP

**User Stories**

- As the owner after logging in, I can see data health metrics so I know what needs attention.
- As a first-time user, I see a setup checklist guiding me through initial configuration.
- As the owner, I can launch any common task from the welcome page without extra navigation.

**Acceptance Criteria**

- [ ] First-run checklist is shown when no completed import exists. Steps: connect data source, review conflicts, set default categories.
- [ ] Checklist step completion state persists across page reloads within the session.
- [ ] Last import card displays: row count, conflict count pending, and import timestamp.
- [ ] Data health panel shows: uncategorized transaction count, potential duplicate count, active account count.
- [ ] Quick action tiles navigate to: APP-104 (Upload), APP-103 (Monthly Summary), APP-114 (Recurring Bills), APP-108 (Global View).
- [ ] Metric cards show skeleton loading state while data fetches.
- [ ] If no data exists, each metric card shows an actionable empty state ("No imports yet — upload a statement").
- [ ] All metric values update to reflect real-time data on page load.

---

## APP-102 — Financial Dashboard

**FR reference:** FR-07  
**Build phase:** MVP

**User Stories**

- As the owner, I can see my overall financial position across all banks without switching between bank-specific views.
- As the owner, I can filter the dashboard by date range.

**Acceptance Criteria**

- [ ] Dashboard shows at minimum: total net cash flow, top 5 spending categories bar chart, per-bank balance breakdown.
- [ ] Date range picker defaults to current month; other options: last 3 months, last 6 months, YTD, custom.
- [ ] All chart data loads asynchronously; loading skeletons shown during fetch.
- [ ] Each chart or card displays its source label and date range.
- [ ] Charts are interactive: hover reveals tooltip with value and percentage.
- [ ] If no data exists for selected period, an actionable empty state is displayed per widget.
- [ ] Fetching failure shows a per-card error state with retry action.
- [ ] Family analytics sections are NOT rendered (excluded per SRS section 9).
- [ ] [OPT] Charts support zoom on desktop.

---

## APP-103 — Monthly Summary

**FR reference:** FR-07  
**Build phase:** MVP

**User Stories**

- As the owner, I can select a year and review month-by-month account totals.
- As the owner, I can export the monthly summary as a PDF.

**Acceptance Criteria**

- [ ] Year selector is present; valid range is 2024 to current year.
- [ ] Table displays all 12 months as rows with per-account balance columns and a net total column.
- [ ] Currency context is shown (SEK and BRL values distinguishable).
- [ ] Export button triggers MOD-204 with PDF as the preselected format.
- [ ] If no data for selected year, an empty state with a link to APP-104 is shown.
- [ ] Table columns are sortable by month.
- [ ] On mobile, table transforms to scrollable card list per month.

---

## APP-104 — Statement Upload Workspace (Shell)

**FR reference:** FR-03  
**Build phase:** MVP  
**Note:** The full upload experience is delivered via WIZ-301; APP-104 is the host page.

**User Stories**

- As the owner, I can land on the upload page and immediately understand which banks are supported.
- As the owner, I can start the upload wizard from this page.

**Acceptance Criteria**

- [ ] Page lists all supported banks (Handelsbanken, AmEx, SEB SJ Prio, Inter Mastercard, Inter Mastercard PDF, Inter Account, Inter Account Monthly, DEV) with their file format requirements.
- [ ] "Start Upload" button launches WIZ-301.
- [ ] Recent uploads summary card shows the last 3 import operations with timestamp and row count.
- [ ] Page is only accessible when authenticated.

---

## APP-107 — Account Transactions (Template Page)

**FR reference:** FR-03, FR-05, FR-11  
**Build phase:** MVP  
**Note:** This template is instantiated for each configured bank account.

**User Stories**

- As the owner, I can view, filter, and sort all transactions for a specific bank account.
- As the owner, I can edit the category or comment on any transaction inline.
- As the owner, I can lock a category so it is never overwritten by the learning engine.
- As the owner, I can export the currently visible transactions.

**Acceptance Criteria**

- [ ] Table displays columns: Date, Description, Amount, Balance, Category, Bank, Comment.
- [ ] All columns are sortable.
- [ ] Filters available: date range, category (multi-select), amount range (min/max), text search.
- [ ] Inline category edit opens a category picker; change is saved immediately.
- [ ] Inline comment edit allows free text; change is saved immediately.
- [ ] Category lock toggle shows lock icon; locked categories are visually distinct.
- [ ] Locked categories cannot be auto-overwritten by the category learning engine.
- [ ] Category or comment save shows a pending→success/error state on the row.
- [ ] Export button triggers MOD-204 with the current filter scope preloaded.
- [ ] Empty state when no transactions: message and link to APP-104.
- [ ] Empty state when filters return no rows: message with a "Clear Filters" action.
- [ ] Table supports virtualized rendering for tables > 500 rows.
- [ ] On mobile, table shows priority columns (Date, Description, Amount) with horizontal scroll for others.
- [ ] Source table name is displayed in the page header.

---

## APP-108 — Unified Global Transactions

**FR reference:** FR-06, FR-11  
**Build phase:** MVP

**User Stories**

- As the owner, I can view all transactions from all banks in one place.
- As the owner, I can trigger a refresh so the aggregated view reflects my latest imports.

**Acceptance Criteria**

- [ ] Transactions are grouped by accordion sections (main transactions, invoices/auto-debits as separate section).
- [ ] Each row shows a source table badge identifying the originating bank table.
- [ ] "Refresh Aggregation" button triggers a recompute; shows progress indicator during refresh.
- [ ] Refresh completion shows a toast with timestamp.
- [ ] Filter toolbar provides: bank filter, category filter, date range, amount range.
- [ ] Export button triggers MOD-204.
- [ ] Empty state if no aggregated data and aggregation has never run: prompt to upload data first.
- [ ] Empty state if no data after refresh: "No transactions found; check account active status."

---

## APP-109 — Custom Multi-Table Aggregation

**FR reference:** FR-17  
**Build phase:** MVP

**User Stories**

- As the owner, I can dynamically select any combination of transaction tables to create a custom analysis view.
- As the owner, I can see a per-table net value summary.
- As the owner, my table selections are saved and restored on next visit.

**Acceptance Criteria**

- [ ] Right-side panel lists all tables discovered via `get_user_accessible_tables()` RPC.
- [ ] Each table has a checkbox; multi-selection is supported.
- [ ] "Select All" and "Deselect All" buttons are present in the selection panel.
- [ ] Main content area shows aggregated rows from selected tables.
- [ ] Two accordion sections: "Main Transactions" (auto-debits excluded) and "Automatic Debit & Invoice Payments."
- [ ] Net value summary card per selected table: table name, transaction count, net value.
- [ ] Net value excludes automatic debit transactions from its calculation.
- [ ] Net value trend chart rendered below or alongside the summary cards.
- [ ] "Refresh Data" button triggers reaggregation from current selections.
- [ ] Table selections are persisted to `localStorage` under key `global_2_selected_tables`.
- [ ] On page load, saved selections are restored and data auto-loads.
- [ ] If no tables are selected, an empty state prompts: "Select one or more tables from the panel to begin."
- [ ] On mobile, the selection panel becomes a slide-over drawer accessible via a "Select Tables" button.
- [ ] Link to APP-110 (category chart) is visible and reflects current selection state.

---

## APP-110 — Custom Multi-Table Category Chart

**FR reference:** FR-17  
**Build phase:** MVP

**User Stories**

- As the owner, I can view a category spending breakdown across my custom table selection.

**Acceptance Criteria**

- [ ] Chart displays total amount per category as a horizontal or vertical bar chart.
- [ ] Chart excludes: invoice categories, payment categories, salary, investment categories.
- [ ] Context banner at top shows which tables are currently selected.
- [ ] If no tables are selected (state shared from APP-109 context), shows same empty state.
- [ ] Legend allows toggling individual category visibility.
- [ ] Hover tooltip shows: category name, total amount, percentage of total.
- [ ] Export chart as image [OPT].
- [ ] Loading skeleton shown while data fetches.
- [ ] Data table fallback for accessibility (hidden by default, accessible via "View as table" toggle).

---

## APP-111 — Account Analytics (Template)

**FR reference:** FR-07  
**Build phase:** MVP

**User Stories**

- As the owner, I can see trend charts and category breakdowns for a single bank account.

**Acceptance Criteria**

- [ ] Page has tab navigation: Overview, Categories, Trends.
- [ ] Overview tab: monthly spend/income bar chart and summary metrics card.
- [ ] Categories tab: category distribution chart for selected period.
- [ ] Trends tab: trend line for selected metric across months.
- [ ] Date range / period selector is consistent with APP-102 patterns.
- [ ] Charts interactive with hover tooltips.
- [ ] Family analytics charts are NOT included.
- [ ] Loading skeletons per chart.
- [ ] Empty state when insufficient history for the selected period.

---

## APP-112 — Global Analytics

**FR reference:** FR-07  
**Build phase:** Phase 2

**User Stories**

- As the owner, I can compare spending and income patterns across multiple banks in a single view.

**Acceptance Criteria**

- [ ] Multi-select bank filter allows selecting any subset of active accounts.
- [ ] At least one selected bank required; deselecting all shows validation prompt.
- [ ] Comparative bar chart shows total amounts per category per bank.
- [ ] Period selector consistent with other analytics pages.
- [ ] Charts use color-blind-safe palette with pattern overlays (WCAG AA).
- [ ] Loading state per chart.
- [ ] Empty state when no transactions for selection.

---

## APP-113 — Investments

**FR reference:** FR-08  
**Build phase:** MVP

**User Stories**

- As the owner, I can see all tracked investment funds with their current and monthly values.
- As the owner, I can trigger a price refresh for all funds.
- As the owner, I can add, edit, and remove funds.
- As the owner, I can edit monthly NAV values directly.

**Acceptance Criteria**

- [ ] Fund table shows: fund name, ticker, current value, last refreshed timestamp, monthly NAV columns for all 12 months.
- [ ] "Refresh All Prices" button triggers server-side Yahoo Finance proxy; shows per-fund progress.
- [ ] Failed fetch for individual fund shows error badge on that row without blocking others.
- [ ] Monthly NAV values are inline-editable numerics; save confirmed per cell.
- [ ] "Add Fund" button opens MOD-209.
- [ ] "Edit" / "Delete" row actions open MOD-209 or a confirmation respectively.
- [ ] Empty state when no funds configured: prompt to add the first fund.
- [ ] Refresh timestamp visible per fund.
- [ ] On mobile, monthly columns are horizontally scrollable with fund name column sticky.

---

## APP-114 — Recurring Bills

**FR reference:** FR-09  
**Build phase:** MVP

**User Stories**

- As the owner, I can see all recurring bills for the year in a matrix with 12-month status.
- As the owner, I can mark individual months as paid and log the payment method.
- As the owner, I can override the amount for a specific month.

**Acceptance Criteria**

- [ ] Year selector present with current year as default.
- [ ] Each bill is a row; each month is a column with paid/unpaid toggle and payment method.
- [ ] Inline toggle for paid status updates immediately.
- [ ] Inline payment method chip is editable per month cell.
- [ ] Monthly amount override editable per cell; base value shown as default.
- [ ] "Add Bill" button opens MOD-208.
- [ ] "Edit Bill" / "Delete Bill" row actions available; delete requires MOD-203 confirmation.
- [ ] Table is sortable by due day and by country.
- [ ] Currency displayed per bill based on country (SEK or BRL).
- [ ] Empty state for current year: prompt to add bills.
- [ ] On mobile, month columns group into swipeable segments; two months per view minimum.

---

## APP-115 — Budgets and Spending Goals

**FR reference:** FR-12  
**Build phase:** Phase 2

**User Stories**

- As the owner, I can set a monthly budget for any spending category and track actual spend against it.
- As the owner, I can review historical budget vs. actual variance for any past month.

**Acceptance Criteria**

- [ ] Budget list shows all categories with: budget amount, current month actual, % consumed, absolute variance.
- [ ] Progress bar per category: default color, amber at 80%, red at 100+%.
- [ ] Inline editing of budget amount; save on blur or Enter.
- [ ] Month/year selector to view historical budget vs. actual.
- [ ] Category with no budget set shows "— No budget set —" and is not treated as zero.
- [ ] "Add Budget" opens MOD-210.
- [ ] Budgets stored in selected currency (SEK or BRL per category context).
- [ ] Empty state: no budgets defined; prompt to add first budget.
- [ ] Progress bars include percentage as visible text (not color only).
- [ ] Uncategorized transactions explicitly excluded from budget calculations (shown in a disclaimer).

---

## APP-116 — Alerts Center

**FR reference:** FR-13  
**Build phase:** Phase 2

**User Stories**

- As the owner, I can see all active alerts grouped by type.
- As the owner, I can dismiss alerts individually or in bulk.
- As the owner, I can navigate directly to the related record from an alert.

**Acceptance Criteria**

- [ ] Alert types: uncategorized transactions, upcoming bill due, budget threshold exceeded, unusual spend.
- [ ] Tabs filter by alert type; "All" tab is default.
- [ ] Each alert shows: type icon, severity badge, description, timestamp, deep-link button to related record.
- [ ] Dismiss button per alert removes it from the list without page reload.
- [ ] "Dismiss All" bulk action with confirmation.
- [ ] Dismissed alert for a bill reactivates the following month (business rule from FR-13).
- [ ] Alert count badge in top navigation bar reflects unread count; updates after dismiss.
- [ ] Empty state: "No active alerts — all clear."
- [ ] Alert computation triggered on page load; loading state shown briefly.
- [ ] Alert badge count in the nav bar is announced via ARIA live region on update.

---

## APP-117 — Global Transaction Search

**FR reference:** FR-16  
**Build phase:** Phase 2

**User Stories**

- As the owner, I can search across all bank tables simultaneously using free text or filters.
- As the owner, I can navigate from a search result to the transaction's source page in context.

**Acceptance Criteria**

- [ ] Search is accessible from the top navigation bar on all authenticated pages.
- [ ] Input has 300 ms debounce before query fires.
- [ ] Filters available: category (multi-select), date range, amount range (min/max), bank (multi-select).
- [ ] Results table shows: Date, Description, Amount, Category, Bank, Source Table.
- [ ] Each result row has a deep-link icon that navigates to the source bank page (APP-107) with the transaction in view.
- [ ] Description match term is highlighted in results.
- [ ] Result count is displayed above the table.
- [ ] Empty state when no query entered: "Type to search across all transactions."
- [ ] Empty state when no matches: "No transactions found. Try adjusting your filters."
- [ ] Query timeout error shows with retry action.
- [ ] On mobile, filters collapse into a slide-over sheet.

---

## APP-118 — Profile and Settings

**FR reference:** FR-10  
**Build phase:** MVP

**User Stories**

- As the owner, I can view and rename the display label for each bank account.
- As the owner, I can toggle accounts active/inactive.
- As the owner, I can change my theme preference and have it persisted.
- As the owner, I can configure the alert bill-due lead time.

**Acceptance Criteria**

- [ ] Account table lists: bank name, country, storage table name (display label editable), active/inactive toggle, last transaction date.
- [ ] Editing the display label updates only the presentational label; the underlying storage table name is unchanged.
- [ ] Toggling inactive immediately excludes the account from aggregation and analytics (validated by checking APP-108/102 behavior).
- [ ] Inactive accounts retain all data and can be reactivated.
- [ ] Theme selector (light/dark/system) is present; selection persists to user profile via Supabase and is restored on next login.
- [ ] Alert lead-time field (days before bill due) is an integer input; default 3.
- [ ] All settings changes require an explicit "Save" action; auto-save is not implemented.
- [ ] Save action triggers MOD-205 confirmation dialog summarizing changed fields.
- [ ] Unsaved changes are indicated with a "Pending changes" banner.
- [ ] Empty state when no accounts discovered: prompt to upload a statement first.

---

## APP-119 — Audit Trail

**FR reference:** FR-14  
**Build phase:** Phase 2

**User Stories**

- As the owner, I can view a complete append-only log of all changes to transactions, bills, and settings.
- As the owner, I can filter the audit log by date, entity type, and action.

**Acceptance Criteria**

- [ ] Audit table columns: Timestamp, Entity Type, Entity ID, Field Changed, Old Value, New Value, Actor, Source.
- [ ] Date range filter defaults to last 7 days; adjustable.
- [ ] Entity type filter: transaction, bill, setting, category-lock.
- [ ] Source filter: user, system.
- [ ] Expanding a row opens a diff view showing old → new value clearly.
- [ ] Audit records cannot be deleted from the UI.
- [ ] Table is paginated or virtualized (audit log may grow large).
- [ ] Empty state: "No audit events for selected period."
- [ ] Export audit slice as CSV [OPT].

---

## APP-120 — Backup and Restore

**FR reference:** FR-15  
**Build phase:** Phase 2

**User Stories**

- As the owner, I can create a labeled snapshot before risky operations.
- As the owner, I can restore from any saved snapshot with a two-step confirmation.

**Acceptance Criteria**

- [ ] Snapshot list shows: name, label, creation date, approximate row count, pinned state.
- [ ] "Create Backup" button opens a form for optional label; creates snapshot on confirm.
- [ ] Maximum 10 retained snapshots; oldest non-pinned auto-purged when limit reached.
- [ ] Pin toggle per snapshot prevents it from auto-purging.
- [ ] "Restore" button launches WIZ-302.
- [ ] WIZ-302 Step 1: select snapshot and review row count impact.
- [ ] WIZ-302 Step 2: MOD-206 — shows impact summary and requires typed confirmation.
- [ ] WIZ-302 Step 3: restore progress indicator.
- [ ] WIZ-302 Step 4: restore completion summary with timestamp and audit event link.
- [ ] Restore failure shows error with rollback status.
- [ ] Restore and backup apply to transaction tables only (not settings or user config, per SRS).
- [ ] Empty state: "No backups yet. Create one before performing bulk operations."

---

## APP-901 — Not Found

**FR reference:** NFR  
**Build phase:** MVP

**Acceptance Criteria**

- [ ] Clear "Page Not Found" heading.
- [ ] "Go to Dashboard" and "Go Home" actions.
- [ ] Authenticated users go to APP-102; unauthenticated users go to APP-001.
- [ ] No sensitive path information exposed.

---

## APP-902 — Unexpected Error

**FR reference:** NFR  
**Build phase:** MVP

**Acceptance Criteria**

- [ ] Non-sensitive error ID and timestamp displayed.
- [ ] "Retry" button attempts reload.
- [ ] "Go to Dashboard" fallback.
- [ ] Error is announced to screen readers via live region.

---

## APP-903 — Offline

**FR reference:** NFR  
**Build phase:** Phase 2

**Acceptance Criteria**

- [ ] Persistent top banner when network is unavailable.
- [ ] "Retry Connection" button in banner.
- [ ] Banner dismisses automatically when connection restores; back-online toast fires.
- [ ] Status announced to screen reader via ARIA live region.

---

## MOD-201 — Duplicate Conflict Resolution Dialog

**FR reference:** FR-04  
**Build phase:** MVP

**Acceptance Criteria**

- [ ] Modal opens automatically after parse step in WIZ-301 if conflicts detected.
- [ ] Each conflict row shows: incoming transaction fields, existing matched transaction fields, side-by-side.
- [ ] Confidence badge per row: 100% red, 90% orange, 70% yellow, 50% grey; label text accompanies color.
- [ ] Row actions: Add (commit incoming), Skip (discard), Edit (modify then commit).
- [ ] Bulk actions: "Add All Safe" (≤70%), "Skip All Conflicts" (>70%), "Reset All."
- [ ] Zero transactions committed until user completes this step.
- [ ] Modal cannot be dismissed without making a decision (no X or Escape close without confirmation).
- [ ] Count of pending decisions shown in modal header.

---

## MOD-202 — Category Assignment Queue

**FR reference:** FR-05  
**Build phase:** MVP

**Acceptance Criteria**

- [ ] Opens after MOD-201 is resolved.
- [ ] Transactions grouped by confidence bucket: High (>85%), Medium (50-85%), Low (<50%), No Match.
- [ ] High-confidence section shows pre-applied suggestions; user can override.
- [ ] Medium/Low section shows suggestions with explainability text per row.
- [ ] Explainability text format: "Matched 'Netflix' (94%) from SEB 2025-03."
- [ ] Bulk approve action for each confidence group.
- [ ] Inline category edit available per row.
- [ ] Lock icon available per row to manually lock category.
- [ ] Progress indicator shows count of resolved vs total.
- [ ] Completing all assignments enables "Commit All" button.
- [ ] Modal cannot be dismissed without committing or explicitly canceling the import.

---

## MOD-203 — Clear Table Confirmation

**FR reference:** FR-03  
**Build phase:** MVP

**Acceptance Criteria**

- [ ] Dialog displays the exact table name being cleared.
- [ ] Warning text explicitly states the action is non-reversible without a restore.
- [ ] User must type the table name to enable the confirm button.
- [ ] Cancel returns without action.
- [ ] Focus is trapped inside dialog until dismissed.

---

## MOD-204 — Export Options Dialog

**FR reference:** FR-11  
**Build phase:** Phase 2

**Acceptance Criteria**

- [ ] Format selector: CSV, XLSX, PDF (PDF only available for monthly summary context).
- [ ] Scope preview: shows row count to be exported and applied filters summary.
- [ ] "Include visible columns only" toggle (default on).
- [ ] Export button triggers download; dialog closes on success.
- [ ] Large export (> 5,000 rows) shows a progress indicator.

---

## MOD-205 — Save Settings Confirmation

**FR reference:** FR-10  
**Build phase:** MVP

**Acceptance Criteria**

- [ ] Dialog lists changed fields and their new values.
- [ ] Confirm saves; cancel returns to editing state.
- [ ] Focus trapped in dialog.

---

## MOD-206 / MOD-207 — Restore Confirmation (Two Steps)

**FR reference:** FR-15  
**Build phase:** Phase 2

**Acceptance Criteria**

- [ ] MOD-206: impact summary showing snapshot label, creation date, row count being restored, and warning that current data will be replaced.
- [ ] MOD-207: requires user to type "RESTORE" to enable the final confirm button.
- [ ] Both steps are sequential; skipping step 1 not possible.
- [ ] Cancel at either step aborts without any data change.

---

## MOD-208 — Add / Edit Bill Dialog

**FR reference:** FR-09  
**Build phase:** MVP

**Acceptance Criteria**

- [ ] Required fields: description, due day (1-28), country (Sweden/Brazil), base value.
- [ ] Due day restricted to 1-28 with validation message explaining the range.
- [ ] Country selection updates the currency label shown next to the base value field.
- [ ] Save creates or updates bill; dialog closes on success.
- [ ] Validation errors are shown inline next to each field.

---

## MOD-209 — Add / Edit Investment Fund Dialog

**FR reference:** FR-08  
**Build phase:** MVP

**Acceptance Criteria**

- [ ] Required fields: fund name, ticker symbol, country.
- [ ] Ticker field accepts alphanumeric characters and common suffixes (e.g. `.ST`, `.SA`).
- [ ] Save creates or updates fund record; dialog closes on success.
- [ ] Delete action (in edit mode) requires an inline confirmation before executing.

---

## MOD-210 — Add / Edit Budget Rule Dialog

**FR reference:** FR-12  
**Build phase:** Phase 2

**Acceptance Criteria**

- [ ] Fields: category (select from existing categories), monthly amount, currency (SEK/BRL).
- [ ] Category picker shows only categories that exist in transaction data.
- [ ] Save creates or updates budget record.
- [ ] Validation: positive non-zero amount required.

---

## WIZ-301 — Upload Wizard (5 Steps)

**FR reference:** FR-03, FR-04, FR-05  
**Build phase:** MVP

**Step 1 — Select Source**

- [ ] Bank selector shows all supported banks with format hints.
- [ ] "Next" disabled until bank is selected.

**Step 2 — Upload Files**

- [ ] Drag-and-drop zone and click-to-browse.
- [ ] Accepted types: `.csv`, `.xlsx`, `.xls`.
- [ ] Selecting an incompatible file type shows an inline error; file is not queued.
- [ ] Bank-parser mismatch produces a named validation error (not a silent parse).
- [ ] "Next" disabled until at least one valid file is queued.
- [ ] Uploaded files show filename, size, and remove button.

**Step 3 — Parse Preview**

- [ ] First 10 rows shown in a preview table after parsing.
- [ ] Row count and any parse warnings are shown.
- [ ] If parse fails entirely, an error is shown with guidance to re-check the bank selection.
- [ ] "Next" disabled if parse has errors.

**Step 4 — Conflict Resolution (MOD-201)**

- [ ] If no conflicts: step shows "No conflicts detected — ready to import."
- [ ] If conflicts: MOD-201 dialog content rendered inline in this step.
- [ ] "Next" only enabled after all conflicts are resolved.

**Step 5 — Category Review (MOD-202)**

- [ ] MOD-202 content rendered inline in this step.
- [ ] "Commit Import" only enabled after review is complete.
- [ ] On commit success: success summary showing rows imported, conflicts resolved, categories assigned.
- [ ] CTA: "View in Transactions" links to APP-107.

---

## WIZ-303 — First-Run Checklist

**FR reference:** FR-02  
**Build phase:** MVP

**Acceptance Criteria**

- [ ] 3 steps: (1) Upload first statement, (2) Review detected conflicts, (3) Confirm default categories.
- [ ] Each step links to the relevant page/action.
- [ ] Completed steps show a checkmark; incomplete steps show an indicator.
- [ ] Checklist dismisses automatically when all steps are complete.
- [ ] State persists in session storage or user profile.

---

---

# Part 2 — Component-to-Page Matrix

> **Legend:** ● = required on this page | ○ = optional enhancement | — = not applicable

| Component          | APP-001 | APP-002 | APP-003 | APP-004 | APP-101 | APP-102 | APP-103 | APP-104 | APP-107 | APP-108 | APP-109 | APP-110 | APP-111 | APP-112 | APP-113 | APP-114 | APP-115 | APP-116 | APP-117 | APP-118 | APP-119 | APP-120 |
| ------------------ | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- |
| Button (Primary)   | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       |
| Button (Secondary) | ●       | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ○       | ●       |
| Button (Danger)    | —       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | —       | ●       |
| Icon Button        | —       | —       | ●       | —       | ●       | ●       | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       |
| Toast              | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ○       | ●       | ●       | ●       | ●       | ●       | ●       | —       | ●       | —       | ●       |
| Alert Banner       | ●       | ●       | —       | ●       | —       | ●       | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | —       | ●       | ●       | ●       | ●       | —       | ●       |
| Modal Dialog       | —       | —       | —       | —       | —       | —       | —       | ●       | ●       | ●       | —       | —       | —       | —       | ●       | ●       | ●       | ●       | —       | ●       | —       | ●       |
| Status Badge       | —       | —       | ●       | —       | ●       | ●       | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       |
| Data Table         | —       | —       | —       | —       | —       | —       | ●       | —       | ●       | ●       | ●       | ○       | —       | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       |
| Inline Editor      | —       | —       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | —       | ●       | ●       | ●       | —       | —       | ●       | —       | —       |
| Filter Bar         | —       | —       | —       | —       | —       | ●       | ●       | —       | ●       | ●       | ●       | —       | ●       | ●       | —       | —       | —       | ●       | ●       | ●       | ●       | —       |
| Filter Chip        | —       | —       | —       | —       | —       | ●       | —       | —       | ●       | ●       | ●       | —       | ●       | ●       | —       | —       | —       | ●       | ●       | —       | ●       | —       |
| Date Range Picker  | —       | —       | —       | —       | —       | ●       | ●       | —       | ●       | ●       | —       | —       | ●       | ●       | —       | ●       | ●       | —       | ●       | ●       | ●       | —       |
| Year Picker        | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | —       | —       | —       | ●       | ●       | ●       | —       | —       | —       | —       | —       |
| Metric Card        | —       | —       | —       | —       | ●       | ●       | —       | —       | —       | —       | ●       | —       | ●       | ●       | —       | —       | ●       | ●       | —       | —       | —       | —       |
| Chart Container    | —       | —       | —       | —       | —       | ●       | ●       | —       | —       | —       | ●       | ●       | ●       | ●       | —       | —       | ●       | —       | —       | —       | —       | —       |
| Bar Chart          | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | ●       | ●       | ●       | ●       | —       | —       | ●       | —       | —       | —       | —       | —       |
| Line / Trend Chart | —       | —       | —       | —       | —       | ●       | ●       | —       | —       | —       | ●       | —       | ●       | ●       | —       | —       | —       | —       | —       | —       | —       | —       |
| Donut / Pie Chart  | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | —       | —       | —       | —       | —       |
| Progress Bar       | —       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | —       | —       | —       | —       | ●       | ●       | —       | —       | —       | —       |
| Skeleton Loader    | —       | ●       | —       | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       |
| Spinner            | —       | ●       | —       | —       | —       | —       | —       | ●       | —       | ●       | ●       | —       | —       | —       | ●       | —       | —       | —       | ●       | —       | —       | ●       |
| Accordion          | ●       | —       | —       | —       | —       | —       | —       | —       | —       | ●       | ●       | —       | —       | —       | —       | —       | —       | —       | —       | ●       | —       | —       |
| Tabs               | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | ●       | —       | ●       | —       | —       |
| File Uploader      | —       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       |
| Stepper            | —       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | ●       |
| Checkbox Group     | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | ●       | —       | —       | —       | —       | ●       | —       | —       | —       |
| Toggle Switch      | —       | —       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       | ●       | —       | —       |
| Text Input         | —       | —       | —       | ●       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | —       | ●       | ●       | ●       | —       | ●       | ●       | —       | —       |
| Numeric Input      | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | ●       | ●       | ●       | —       | —       | ●       | —       | —       |
| Select / Dropdown  | —       | —       | —       | ●       | —       | —       | ●       | ●       | ●       | ●       | —       | —       | ●       | ●       | ●       | ●       | ●       | —       | ●       | ●       | —       | —       |
| Multi-Select       | —       | —       | —       | —       | —       | ●       | —       | —       | ●       | ●       | ●       | —       | ●       | ●       | —       | —       | ●       | —       | ●       | —       | —       | —       |
| Search Input       | —       | —       | —       | —       | —       | —       | —       | —       | ●       | ●       | —       | —       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       |
| Breadcrumb         | —       | —       | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       |
| Side Drawer        | —       | —       | —       | —       | —       | —       | —       | —       | ●       | ●       | ●       | —       | —       | ●       | —       | —       | —       | ●       | ●       | —       | —       | —       |
| Diff Viewer        | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | ●       | ●       |
| Confidence Badge   | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       |
| Source Table Badge | —       | —       | —       | —       | —       | —       | —       | —       | ●       | ●       | ●       | ●       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       |
| Lock Indicator     | —       | —       | —       | —       | —       | —       | —       | —       | ●       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       |
| Notification Bell  | —       | —       | —       | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       |
| Context Banner     | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       | ●       | ●       | —       | —       | —       | —       | —       | —       | —       | —       | —       | —       |
| Empty State Panel  | ○       | —       | —       | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       |
| Error Card         | —       | ●       | —       | ●       | —       | ●       | —       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | ●       | —       | ●       | —       | ●       | —       | —       | ●       |

---

## Component Design Priority

Components marked ● on 10+ pages should be built and finalized first:

| Rank | Component         | Pages used | Priority               |
| ---- | ----------------- | ---------- | ---------------------- |
| 1    | Button (Primary)  | 21         | Build first — Sprint 0 |
| 2    | Toast             | 19         | Build first — Sprint 0 |
| 3    | Skeleton Loader   | 21         | Build first — Sprint 0 |
| 4    | Breadcrumb        | 20         | Build first — Sprint 0 |
| 5    | Empty State Panel | 19         | Build first — Sprint 0 |
| 6    | Status Badge      | 18         | Sprint 0               |
| 7    | Alert Banner      | 16         | Sprint 0               |
| 8    | Data Table        | 13         | Sprint 1               |
| 9    | Filter Bar        | 11         | Sprint 1               |
| 10   | Modal Dialog      | 11         | Sprint 1               |
| 11   | Chart Container   | 8          | Sprint 1               |
| 12   | Metric Card       | 7          | Sprint 1               |
| 13   | Filter Chip       | 9          | Sprint 1               |

---

---

# Part 3 — Prioritized Build Sequence

## Guiding Principles

1. **Zero broken states**: every MVP page must have its empty state, error state, and loading state before shipping.
2. **Auth-first**: nothing else can be built or tested without a working auth gate.
3. **Data before UI**: ingest path (upload → conflict → category) must work before analytics pages have real data to render.
4. **Template pages first**: APP-107 (Account Transactions) and APP-111 (Account Analytics) are templates; build once, instantiate many.
5. **New requirements (FR-11 to FR-16) are Phase 2**: they improve value but are not core to daily use.

---

## Phase 0 — Foundation (Sprint 0-1)

Goal: Core infrastructure, shared components, auth, and navigation shell.

| Task ID | Description                                                                                                      | APP-IDs     | SRS ref     | Est. complexity |
| ------- | ---------------------------------------------------------------------------------------------------------------- | ----------- | ----------- | --------------- |
| P0-01   | Design token setup: typography, spacing, color, dark mode, breakpoints                                           | All         | NFR         | S               |
| P0-02   | Base component library: Button, Badge, Toast, Skeleton, Breadcrumb, Empty State, Alert Banner, Card, Icon Button | All         | NFR         | M               |
| P0-03   | Layout shells: T-01 (public), T-02 (authenticated), T-04 (settings)                                              | All         | NFR         | M               |
| P0-04   | Primary and secondary navigation components with responsive behavior                                             | All         | NFR         | M               |
| P0-05   | APP-001 Landing Page                                                                                             | APP-001     | FR-01       | S               |
| P0-06   | APP-002 Sign In Gateway + Google OAuth integration                                                               | APP-002     | FR-01       | M               |
| P0-07   | APP-003 Unauthorized Page                                                                                        | APP-003     | FR-01       | S               |
| P0-08   | Config-driven access control allowlist (replace hardcoded user ID)                                               | APP-002/003 | FR-01       | S               |
| P0-09   | APP-004 Contact / Request Access                                                                                 | APP-004     | FR-01       | S               |
| P0-10   | APP-901 Not Found + APP-902 Unexpected Error pages                                                               | APP-901/902 | NFR         | S               |
| P0-11   | Supabase client setup, RPC table discovery, auth context                                                         | All         | Integration | M               |

---

## Phase 1 — MVP Core (Sprints 2-5)

Goal: Data ingestion, transaction management, and primary analytics working end-to-end.

### Sprint 2 — Upload and Ingestion

| Task ID | Description                                                                      | APP-IDs | SRS ref | Est. complexity |
| ------- | -------------------------------------------------------------------------------- | ------- | ------- | --------------- |
| P1-01   | APP-104 Upload Workspace shell                                                   | APP-104 | FR-03   | S               |
| P1-02   | WIZ-301 Step 1 and Step 2: bank select + file upload + parse preview             | WIZ-301 | FR-03   | L               |
| P1-03   | Bank parsers: all 8 supported formats normalized to transaction schema           | WIZ-301 | FR-03   | L               |
| P1-04   | MOD-203 Clear Table Confirmation dialog                                          | MOD-203 | FR-03   | S               |
| P1-05   | WIZ-301 Step 4: MOD-201 Conflict Resolution dialog                               | MOD-201 | FR-04   | L               |
| P1-06   | Levenshtein distance matching engine + 4-level confidence model                  | MOD-201 | FR-04   | M               |
| P1-07   | WIZ-301 Step 5: MOD-202 Category Assignment Queue                                | MOD-202 | FR-05   | L               |
| P1-08   | Category learning engine: cross-table corpus, confidence scoring, explainability | MOD-202 | FR-05   | L               |
| P1-09   | Auto-apply safety rules: bank-aware profiles, lock respect, conflict check       | MOD-202 | FR-05   | M               |
| P1-10   | Transactional write path with retry and rollback                                 | WIZ-301 | FR-03   | M               |

### Sprint 3 — Transaction Management

| Task ID | Description                                                             | APP-IDs     | SRS ref | Est. complexity |
| ------- | ----------------------------------------------------------------------- | ----------- | ------- | --------------- |
| P1-11   | Data Table and Filter Bar base components                               | All         | NFR     | M               |
| P1-12   | APP-107 Account Transactions template: table, filters, sort, pagination | APP-107     | FR-03   | M               |
| P1-13   | Inline category edit with learning corpus contribution                  | APP-107     | FR-05   | M               |
| P1-14   | Inline comment edit                                                     | APP-107     | FR-03   | S               |
| P1-15   | Category lock / unlock with lock indicator                              | APP-107     | FR-05   | S               |
| P1-16   | APP-108 Unified Global Transactions with accordion sections             | APP-108     | FR-06   | M               |
| P1-17   | Aggregation refresh actions (Sweden, Brazil, Global)                    | APP-108     | FR-06   | M               |
| P1-18   | Source table badge component                                            | APP-107/108 | FR-06   | S               |
| P1-19   | APP-101 Welcome Launchpad: metrics, quick actions, WIZ-303 checklist    | APP-101     | FR-02   | M               |

### Sprint 4 — Analytics Core

| Task ID | Description                                                                           | APP-IDs    | SRS ref | Est. complexity |
| ------- | ------------------------------------------------------------------------------------- | ---------- | ------- | --------------- |
| P1-20   | Chart Container base component + accessible data table fallback                       | All charts | NFR     | M               |
| P1-21   | APP-102 Financial Dashboard: KPI cards, net cash flow, category chart, bank split     | APP-102    | FR-07   | L               |
| P1-22   | APP-103 Monthly Summary: year selector, monthly table, currency context               | APP-103    | FR-07   | M               |
| P1-23   | APP-111 Account Analytics template: tabs, trend chart, category split                 | APP-111    | FR-07   | M               |
| P1-24   | Instantiate APP-111 for each supported bank (HB, Amex, SJ Prio, Inter, Inter Account) | APP-111    | FR-07   | S               |

### Sprint 5 — Finance Operations

| Task ID | Description                                                                           | APP-IDs | SRS ref | Est. complexity |
| ------- | ------------------------------------------------------------------------------------- | ------- | ------- | --------------- |
| P1-25   | APP-113 Investments: fund table, per-fund refresh, Yahoo Finance proxy                | APP-113 | FR-08   | M               |
| P1-26   | MOD-209 Add/Edit Investment Fund dialog                                               | MOD-209 | FR-08   | S               |
| P1-27   | APP-114 Recurring Bills: 12-month matrix, inline edits, year selector                 | APP-114 | FR-09   | L               |
| P1-28   | MOD-208 Add/Edit Bill dialog                                                          | MOD-208 | FR-09   | S               |
| P1-29   | APP-118 Profile and Settings: account mapping table, active toggle, theme persistence | APP-118 | FR-10   | M               |
| P1-30   | MOD-205 Save Settings confirmation dialog                                             | MOD-205 | FR-10   | S               |
| P1-31   | Theme persistence to Supabase user profile and restore on login                       | APP-118 | FR-10   | S               |

---

## Phase 1.5 — MVP Completion (Sprint 6)

Goal: Multi-table aggregation (exists in legacy, requires port to new app) and settings completion.

| Task ID | Description                                                                            | APP-IDs | SRS ref | Est. complexity |
| ------- | -------------------------------------------------------------------------------------- | ------- | ------- | --------------- |
| P1-32   | TableSelectionContext port: localStorage persistence, select/deselect all              | APP-109 | FR-17   | S               |
| P1-33   | APP-109 Custom Multi-Table Aggregation: selection panel, accordion sections, net value | APP-109 | FR-17   | M               |
| P1-34   | APP-110 Custom Multi-Table Category Chart: bar chart with exclusions                   | APP-110 | FR-17   | M               |
| P1-35   | APP-112 Global Analytics: comparative bank charts                                      | APP-112 | FR-07   | M               |

---

## Phase 2 — Enhanced Features (Sprints 7-10)

Goal: New gap-analysis requirements that were not present in the legacy system.

### Sprint 7 — Data Export

| Task ID | Description                                                                  | APP-IDs         | SRS ref | Est. complexity |
| ------- | ---------------------------------------------------------------------------- | --------------- | ------- | --------------- |
| P2-01   | MOD-204 Export Options dialog: format selector, scope preview, column toggle | MOD-204         | FR-11   | M               |
| P2-02   | CSV export (client-side) for all transaction table views                     | APP-107/108/109 | FR-11   | M               |
| P2-03   | XLSX export (client-side) for all transaction table views                    | APP-107/108/109 | FR-11   | M               |
| P2-04   | PDF export for APP-103 Monthly Summary                                       | APP-103         | FR-11   | M               |

### Sprint 8 — Budgets and Alerts

| Task ID | Description                                                                           | APP-IDs | SRS ref | Est. complexity |
| ------- | ------------------------------------------------------------------------------------- | ------- | ------- | --------------- |
| P2-05   | Budget data model and CRUD API                                                        | APP-115 | FR-12   | M               |
| P2-06   | APP-115 Budgets page: category table, progress bars, historical comparison            | APP-115 | FR-12   | M               |
| P2-07   | MOD-210 Add/Edit Budget dialog                                                        | MOD-210 | FR-12   | S               |
| P2-08   | Alert computation engine: uncategorized, upcoming bills, budget breach, unusual spend | APP-116 | FR-13   | L               |
| P2-09   | APP-116 Alerts Center: type tabs, alert list, dismiss                                 | APP-116 | FR-13   | M               |
| P2-10   | Notification bell in nav bar with unread count and ARIA live region                   | All     | FR-13   | S               |
| P2-11   | Alert lead-time setting in APP-118                                                    | APP-118 | FR-13   | S               |

### Sprint 9 — Search and Observability

| Task ID | Description                                                                           | APP-IDs | SRS ref | Est. complexity |
| ------- | ------------------------------------------------------------------------------------- | ------- | ------- | --------------- |
| P2-12   | APP-117 Global Search: debounced multi-table query, filters, result table             | APP-117 | FR-16   | L               |
| P2-13   | Deep-link from search result to source page with transaction highlighted              | APP-107 | FR-16   | M               |
| P2-14   | Audit log write path: record events for transaction, bill, settings, category changes | All     | FR-14   | M               |
| P2-15   | APP-119 Audit Trail: table, date/entity filters, diff viewer                          | APP-119 | FR-14   | M               |

### Sprint 10 — Safety and Resilience

| Task ID | Description                                                                    | APP-IDs     | SRS ref | Est. complexity |
| ------- | ------------------------------------------------------------------------------ | ----------- | ------- | --------------- |
| P2-16   | Backup creation API: snapshot all transaction tables                           | APP-120     | FR-15   | M               |
| P2-17   | Backup list and pin management                                                 | APP-120     | FR-15   | S               |
| P2-18   | WIZ-302 Restore Wizard: snapshot select, impact review, dual confirm, progress | APP-120     | FR-15   | L               |
| P2-19   | MOD-206 and MOD-207 restore confirmation dialogs                               | MOD-206/207 | FR-15   | M               |
| P2-20   | APP-903 Offline detection banner and back-online toast                         | APP-903     | NFR     | S               |

---

## Build Sequence Summary

```
Sprint 0   Foundation: tokens, components, shells, auth gate
Sprint 1   Part of foundation: layout polish, nav, error pages
Sprint 2   Upload wizard: ingest, parse, conflict detection, category assignment
Sprint 3   Transactions: per-account table, global table, aggregation
Sprint 4   Analytics: dashboard, monthly summary, per-account analytics
Sprint 5   Finance ops: investments, bills, settings
Sprint 6   Multi-table (FR-17), global analytics
─────────────────── MVP COMPLETE ───────────────────
Sprint 7   Data export (FR-11)
Sprint 8   Budgets (FR-12) + Alerts (FR-13)
Sprint 9   Global search (FR-16) + Audit trail (FR-14)
Sprint 10  Backup/restore (FR-15) + Offline (NFR)
─────────────────── PHASE 2 COMPLETE ───────────────
```

---

## Complexity Key

| Label | Description          |
| ----- | -------------------- |
| S     | Small — 1 to 2 days  |
| M     | Medium — 3 to 5 days |
| L     | Large — 1 to 2 weeks |

---

## FR-to-Sprint Coverage Map

| FR    | Requirement                                 | Phase   | Sprints    |
| ----- | ------------------------------------------- | ------- | ---------- |
| FR-01 | Auth and Access Control                     | MVP     | Sprint 0   |
| FR-02 | Welcome Launchpad                           | MVP     | Sprint 3   |
| FR-03 | Statement Upload and Ingestion              | MVP     | Sprint 2   |
| FR-04 | Duplicate Detection and Conflict Resolution | MVP     | Sprint 2   |
| FR-05 | Category Learning and Assignment            | MVP     | Sprint 2-3 |
| FR-06 | Global Aggregation                          | MVP     | Sprint 3   |
| FR-07 | Financial Analytics                         | MVP     | Sprint 4   |
| FR-08 | Investment Tracking                         | MVP     | Sprint 5   |
| FR-09 | Recurring Bills                             | MVP     | Sprint 5   |
| FR-10 | Profile and Settings                        | MVP     | Sprint 5   |
| FR-17 | Multi-Table Aggregation and Chart           | MVP     | Sprint 6   |
| FR-11 | Data Export                                 | Phase 2 | Sprint 7   |
| FR-12 | Budget Goals                                | Phase 2 | Sprint 8   |
| FR-13 | Alerts and Notifications                    | Phase 2 | Sprint 8   |
| FR-14 | Audit Trail                                 | Phase 2 | Sprint 9   |
| FR-16 | Global Search                               | Phase 2 | Sprint 9   |
| FR-15 | Backup and Restore                          | Phase 2 | Sprint 10  |

---

## Open Questions That Block Specific Sprints

| OQ                                          | Blocks                        | Sprint impact                                                                                     |
| ------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------- |
| OQ-01 (unusual spend threshold)             | P2-08 alert engine            | Sprint 8 cannot complete unusual spend alert without this resolved                                |
| OQ-02 (budget scope per-bank vs. global)    | P2-05/06 budget schema and UI | Sprint 8 schema design blocked                                                                    |
| OQ-03 (backup granularity)                  | P2-16 backup API              | Sprint 10 scope unclear until resolved                                                            |
| OQ-04 (search pagination)                   | P2-12 global search           | Sprint 9 UX and performance model blocked                                                         |
| OQ-05 (category learning weighting)         | P1-08 learning engine         | Sprint 2 can build with flat weighting; resolve before Sprint 6 if decay model wanted             |
| OQ-06 (fund config: in-app vs. config file) | P1-25 investments             | Sprint 5 — resolve before building fund management UI; in-app assumed as default                  |
| OQ-07 (additional banks)                    | P1-03 parsers                 | Sprint 2 — safe to proceed with known 8 parsers; new parsers addable without architectural change |
