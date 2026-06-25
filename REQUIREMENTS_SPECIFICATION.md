# Software Requirements Specification (SRS)

**Project:** FINKER — Personal Finance Tracker  
**Version:** 1.0  
**Date:** 2026-06-25  
**Status:** Approved for development  
**Method:** Reverse-engineered from existing codebase with interactive stakeholder validation

---

## Traceability Legend

| Code        | Source                                              |
| ----------- | --------------------------------------------------- |
| `[EXIST]`   | Requirement derived from existing implementation    |
| `[IMPROVE]` | Modified version of existing functionality          |
| `[NEW]`     | Net-new requirement identified during gap analysis  |
| `[EXCL]`    | Discovered in legacy system, intentionally excluded |

---

# 1. Executive Summary

## 1.1 System Purpose

FINKER is a personal financial management web application for a single owner who manages finances across two countries (Sweden and Brazil), multiple bank accounts, and multiple currencies. The system provides a centralised platform for ingesting bank statements, detecting and resolving duplicates, managing transaction categories, tracking investments, and producing multi-dimensional financial analytics.

## 1.2 Business Objectives

1. Eliminate manual spreadsheet reconciliation across Swedish and Brazilian bank accounts.
2. Provide a single accurate source of truth for all personal and household transactions.
3. Produce monthly financial summaries that account for multi-currency contexts.
4. Reduce time spent on category assignment through progressive machine-learning from historical data.
5. Track recurring bill obligations and ensure none are missed or double-counted.
6. Monitor investment portfolio performance over time.
7. Support planned-vs-actual budget analysis per spending category.

## 1.3 Scope

In scope:

- Bank statement ingestion for Swedish and Brazilian bank accounts.
- Transaction management including deduplication and categorisation.
- Financial analytics, charts, and monthly summaries.
- Investment portfolio tracking with market price refresh.
- Recurring bills management.
- User profile and workspace settings.
- Data export, global search, budget goals, alerts, audit trail, and backup.

Out of scope:

- Email platform integration (Gmail or other providers).
- Family/multi-user collaborative finance features.
- Developer or code analysis tooling.
- Payment initiation or bank connectivity via open-banking APIs.

---

# 2. Stakeholders and User Roles

## 2.1 Primary User

| Attribute      | Value                                  |
| -------------- | -------------------------------------- |
| Role           | Owner/Administrator                    |
| Count          | 1 (single-user system)                 |
| Access level   | Full access to all features            |
| Authentication | Google OAuth (single approved account) |

## 2.2 Unauthenticated Visitor

Any person reaching the application URL who is not the approved owner.

| Attribute | Value                  |
| --------- | ---------------------- |
| Access    | Landing page only      |
| Actions   | Sign in (Google OAuth) |

---

# 3. Functional Requirements

---

## FR-01: Authentication and Access Control

### 3.1.1 Description `[EXIST][IMPROVE]`

The application uses Google OAuth as its sole authentication method. Access is restricted to exactly one approved account. Any signed-in user not matching the approved identity is redirected to the unauthorized page.

### 3.1.2 User Stories

- As the owner, I can sign in with my Google account so I gain access to all financial data.
- As the owner, I can sign out from any page so my session is terminated securely.
- As an unauthenticated visitor, I see a landing page that explains the product and offers a sign-in action.
- As an authenticated but unauthorized user, I see a clear message stating the system is private and the options available to me.

### 3.1.3 Acceptance Criteria

- Only Google OAuth is available as a sign-in method; no email/password or other OAuth providers.
- Access control is driven by a config-driven allowlist, not a hardcoded user ID in source code. `[IMPROVE: G4]`
- A signed-in unauthorized user sees their Google email address displayed on the unauthorized page.
- The unauthorized page provides three explicit actions: Switch account (sign out and redirect to login), Request access (opens contact), and Return home.
- On successful authentication the user is redirected to the welcome page.
- All application routes except `/`, `/auth/*`, and `/unauthorized` enforce authentication.

### 3.1.4 Business Rules

- Exactly one approved account may access the system at any time.
- Approval is managed via configuration, not embedded in application code.
- OAuth tokens must not be exposed to the client-side application layer.

---

## FR-02: Welcome Page

### 3.2.1 Description `[IMPROVE]`

The welcome page serves as the post-login operational launchpad. It provides first-run guidance, quick navigation to high-frequency flows, last import status, and data health indicators.

### 3.2.2 User Stories

- As the owner after logging in, I see a summary of data health so I can immediately assess what needs attention.
- As a new user on first run, I see a checklist guiding me through initial setup steps.
- As the owner, I can launch any common task directly from the welcome page without navigating manually.

### 3.2.3 Acceptance Criteria

- First-run checklist is shown if the user has fewer than one completed import. Steps: connect first data source, review conflicts, finalise default categories.
- Last import status card shows: imported row count, conflicts pending, and timestamp of last import.
- Data health panel shows: count of uncategorized transactions, potential duplicates pending resolution, and connected active accounts count.
- Quick action links to: Upload Statement, Monthly Summary, Recurring Bills, and Global View.
- Checklist completion state persists per user session.

---

## FR-03: Bank Statement Upload and Ingestion

### 3.3.1 Description `[EXIST]`

The upload module accepts bank statement files in bank-specific formats, parses them into normalised transaction records, and writes them to the appropriate storage table. Auto-retry and error recovery are built into the write path.

### 3.3.2 Supported Banks and Formats

| Bank                           | Country | Format                                          | Table Naming Pattern |
| ------------------------------ | ------- | ----------------------------------------------- | -------------------- |
| Handelsbanken                  | Sweden  | CSV/XLSX (Swedish column names)                 | `HB_YYYY`            |
| American Express               | Sweden  | CSV/XLSX                                        | `amex_YYYY`          |
| SEB SJ Prio                    | Sweden  | CSV/XLSX                                        | `seb_sj_prio_YYYY`   |
| Inter Mastercard               | Brazil  | CSV (`fatura-inter-YYYY-MM.csv`)                | `INMC_YYYYMM`        |
| Inter Mastercard (PDF-derived) | Brazil  | CSV                                             | `INMCPDF_YYYYMM`     |
| Inter Account                  | Brazil  | Semicolon-delimited CSV                         | `IN_YYYY`            |
| Inter Account Monthly          | Brazil  | CSV (`Extrato-DD-MM-YYYY-a-DD-MM-YYYY-CSV.csv`) | `INACC_YYYYMM`       |
| DEV                            | Test    | CSV                                             | `test_transactions`  |

### 3.3.3 User Stories

- As the owner, I can select a bank and upload one or more statement files so transactions are imported into the correct storage table.
- As the owner, I can clear all data from a table after confirming a destructive-action dialog.
- As the owner, I am informed of the progress and outcome of every upload with row count, error details, and retry status.

### 3.3.4 Acceptance Criteria

- Accepted file types: `.csv`, `.xlsx`, `.xls`.
- User selects the target bank before uploading; bank selection determines the parser applied.
- Parser normalises all fields to the Transaction schema (see Data Requirements).
- If the target table does not exist it is created automatically before the first write.
- Upload applies automatic retry up to 2 times with a minimum 500 ms delay between retries.
- A 1-second stabilisation delay is applied after table creation before the first write attempt.
- Upload progress is surfaced to the user as a visible status indicator.
- Clearing a table requires an explicit confirmation dialog; the action is non-reversible without a restore.
- After successful upload, the duplicate detection flow is triggered automatically before final commit.

### 3.3.5 Business Rules

- Each bank has exactly one registered parser; applying the wrong parser must produce a validation error, not silent bad data.
- Amount fields are normalised to numeric (decimal) regardless of source locale formatting.
- Date fields are normalised to `YYYY-MM-DD` format.
- The `user_id` field is always populated with the authenticated owner's ID at write time.

---

## FR-04: Duplicate Detection and Conflict Resolution

### 3.4.1 Description `[EXIST]`

Before transactions are committed to storage, the system compares incoming records against existing data and presents potential duplicates for user review using a four-level confidence model.

### 3.4.2 Match Confidence Levels

| Level | Label              | Criteria                                                      | Visual indicator |
| ----- | ------------------ | ------------------------------------------------------------- | ---------------- |
| 100%  | Exact duplicate    | Same date, description, amount                                | Red              |
| 90%   | High confidence    | Same date and amount, Levenshtein distance ≤ 2 on description | Orange           |
| 70%   | Possible duplicate | Date ±1 day, same amount                                      | Yellow           |
| 50%   | Suspicious         | Similar date, amount, and description combination             | Grey             |

### 3.4.3 User Stories

- As the owner, I can review each detected conflict before import so I do not double-count transactions.
- As the owner, I can take row-level actions (add, skip, edit) on each conflict.
- As the owner, I can apply bulk actions (Add All Safe, Skip All Conflicts, Reset All) to resolve conflicts quickly.

### 3.4.4 Acceptance Criteria

- Conflict review dialog is presented before any new transaction is written to storage.
- Each conflict row displays: the incoming transaction, the existing matched transaction, and the match confidence level with its colour indicator.
- Row-level actions available: Add (commit incoming), Skip (discard incoming), Edit (modify before commit).
- Bulk actions available: Add All Safe (commits all 70% and below), Skip All Conflicts (discards all above 70%), Reset (returns all rows to pending state).
- Zero transactions are written until the user completes the conflict review step.
- After resolution the system proceeds to the category assignment flow.

### 3.4.5 Business Rules

- Comparison uses Levenshtein distance for description similarity, not exact string match.
- Adjacent-day matching (±1 day) counts only when amount matches exactly.
- Conflict detection queries only the target table for the current upload, not all tables.

---

## FR-05: Automatic Category Learning and Assignment

### 3.5.1 Description `[IMPROVE]`

The system learns category assignments from historical transaction data across all bank tables and suggests categories for incoming transactions with confidence scoring, explainability, and safety controls.

### 3.5.2 Confidence Levels

| Level    | Threshold | Action                                               |
| -------- | --------- | ---------------------------------------------------- |
| High     | > 85%     | Eligible for auto-apply (with safety rules enforced) |
| Medium   | 50–85%    | Surfaced for manual review                           |
| Low      | < 50%     | Surfaced for manual review                           |
| No match | 0%        | Manual assignment required                           |

### 3.5.3 User Stories

- As the owner, I see a suggested category for each new transaction alongside the reason it was suggested.
- As the owner, high-confidence suggestions are pre-applied so I only need to review uncertain ones.
- As the owner, I can bulk-approve medium-confidence suggestions or edit them individually.
- As the owner, I can manually lock a category on any transaction so it is never overwritten by future suggestions.
- As the owner, my accept/reject decisions improve the quality of future suggestions.

### 3.5.4 Acceptance Criteria

- The system queries all accessible transaction tables to build the matching corpus.
- Each suggestion includes: suggested category, confidence score, and explainability text (e.g. "Matched merchant 'Netflix' with 94% similarity from SEB 2025-03").
- High-confidence auto-apply only applies when: confidence > 85% AND no conflicting historical category exists AND the transaction is not manually locked.
- Bank-aware learning profiles allow the same merchant name to map to a different category by country/account when historical evidence supports it.
- A human-in-the-loop queue presents all medium/low confidence transactions grouped for fast bulk approve or edit action.
- Manually locked categories display a lock indicator and are never overwritten by the suggestion engine.
- Accepted and rejected suggestions are recorded and used to retrain matching weights over time.
- The category assignment step completes the upload flow; transactions are committed only after this step.

### 3.5.5 Business Rules

- Auto-apply never triggers for medium, low, or no-match confidence records.
- Auto-apply never overwrites a manually locked category.
- Category changes made outside the upload flow (inline edits on transaction tables) also contribute to the learning corpus.

---

## FR-06: Global Aggregation and Unified Transaction Views

### 3.6.1 Description `[EXIST]`

The system maintains aggregated transaction tables that combine records from multiple individual bank tables into country-level and global unified views, enabling cross-source analysis.

### 3.6.2 Aggregated Surfaces

| View              | Scope                                          |
| ----------------- | ---------------------------------------------- |
| Sweden aggregated | All Swedish bank tables for a given year       |
| Brazil aggregated | All Brazilian bank tables for a given year     |
| Global            | All bank tables across all countries and years |

### 3.6.3 User Stories

- As the owner, I can view all transactions from all banks on a single page without switching bank-specific views.
- As the owner, I can trigger an aggregation refresh for any country or globally so the unified view reflects recent imports.
- As the owner, I can filter the global view by bank, category, date range, and amount range.

### 3.6.4 Acceptance Criteria

- Aggregation is triggered on-demand by the user via an explicit refresh action.
- Aggregated tables are recalculated from source data on each refresh (not immutable snapshots).
- The global view supports accordion-based section grouping (main transactions, credit cards, invoices, etc.).
- The source table of each transaction is visible in the global view.
- Each bank-specific view continues to operate independently as a filtered subset.
- The RPC function `get_user_accessible_tables()` (or equivalent) provides the mechanism for dynamic table discovery.

### 3.6.5 Business Rules

- Aggregated views are always derived from source tables; they are never the system of record.
- Adding or removing a source bank table does not require code changes; table discovery is dynamic.

---

## FR-07: Financial Analytics, Dashboard, and Charts

### 3.7.1 Description `[EXIST]`

The system provides multi-dimensional financial analytics including a top-level dashboard, per-bank trend views, category breakdowns, and a monthly financial overview, all rendered as interactive charts and summary cards.

### 3.7.2 Analytics Surfaces

| Page                       | Purpose                                                         |
| -------------------------- | --------------------------------------------------------------- |
| Dashboard                  | Multi-metric overview with portfolio-level charts               |
| Monthly Summary            | Month-by-month rollups with year filtering and currency context |
| Handelsbanken analytics    | HB-specific trends, categories, and overview charts             |
| American Express analytics | Amex transaction trends and category splits                     |
| Inter (Brazil) analytics   | Inter account and card-level charts                             |
| SJ Prio analytics          | SEB SJ Prio card trends                                         |
| Global analytics           | Cross-bank unified chart views                                  |

### 3.7.3 User Stories

- As the owner, I can view a dashboard that summarises my financial position across all banks in a single screen.
- As the owner, I can navigate to any bank-specific analytics page to inspect trends for that account.
- As the owner, I can select a year and view month-by-month summaries including currency-converted values.
- As the owner, I can view category breakdowns per bank and globally.

### 3.7.4 Acceptance Criteria

- Dashboard displays at minimum: total balance trend, net cash flow, top spending categories, and per-bank breakdown.
- Monthly summary supports year selection (2024 onwards) and displays aggregated account balances per month.
- Monthly summary surfaces currency context (SEK and BRL) with conversion-aware totals.
- All charts are interactive (hover tooltips, zoom where applicable).
- Data source transparency: each chart or summary card displays the data sources and date range it covers.
- Chart data is loaded asynchronously; loading states are shown while data is fetching.

### 3.7.5 Business Rules

- Family-specific analytics charts are not part of this module (excluded per stakeholder decision).
- Analytics are read-only views; no data modifications are initiated from analytics pages.

---

## FR-08: Investment Portfolio Tracking

### 3.8.1 Description `[EXIST]`

The system tracks investment fund holdings and monthly net asset values, with on-demand market price refresh via a server-side market data proxy.

### 3.8.2 User Stories

- As the owner, I can view all tracked investment funds with their current values and monthly history.
- As the owner, I can trigger a manual price refresh to fetch the latest market prices for all tracked funds.
- As the owner, I can see which month's data was last updated and when the refresh occurred.

### 3.8.3 Acceptance Criteria

- Investment page displays each fund with: fund name, ticker, current value, and monthly NAV history.
- Price refresh is manually triggered; no automatic scheduled refresh.
- Market price data is fetched server-side (not client-side) to avoid CORS issues and prevent API key exposure.
- Refresh updates the persistent investment data store with latest values and a refresh timestamp.
- Monthly historical values are editable by the owner.
- Funds are configurable (add/remove/rename) without code changes.

### 3.8.4 Business Rules

- Market price data source is Yahoo Finance (via server-side proxy).
- Failed price fetch for one fund does not block updates for other funds.
- Investment data is stored in the application's persistent data layer, not in the transaction tables.

---

## FR-09: Recurring Bills Management

### 3.9.1 Description `[EXIST]`

The system manages fixed and variable recurring financial obligations, tracking payment status and payment method for each month of the year per bill.

### 3.9.2 Data Model per Bill

| Field                  | Description                                 |
| ---------------------- | ------------------------------------------- |
| Description            | Bill name                                   |
| Due day                | Day of month payment is due                 |
| Country                | Sweden or Brazil (drives currency display)  |
| Base value             | Default monthly amount                      |
| Monthly value override | Per-month amount if different from base     |
| Monthly paid status    | Boolean per month (12 fields)               |
| Monthly payment method | Payment method string per month (12 fields) |

### 3.9.3 User Stories

- As the owner, I can create a recurring bill with its base amount, due date, and country.
- As the owner, I can mark each month as paid and record which payment method was used.
- As the owner, I can set a different amount for any individual month without changing the base.
- As the owner, I can view all bills in a year with their 12-month payment status at a glance.

### 3.9.4 Acceptance Criteria

- Bill creation form requires: description, due day, country, base value.
- Year selection is available on the bills page.
- Each bill row shows 12 month columns with paid/unpaid status and payment method indicators.
- Inline editing of monthly status, amount, and payment method without leaving the page.
- Country field maps to currency display (SEK for Sweden, BRL for Brazil).
- Bill list is sortable by due day and country.

### 3.9.5 Business Rules

- Bills are annual records; a new year creates a fresh set of 12 monthly statuses.
- Payment status and method are independent fields; paying does not require a payment method to be set.

---

## FR-10: Profile and Settings Management

### 3.10.1 Description `[EXIST]`

The settings module allows the owner to configure workspace behavior including bank account display names, table name mappings, active/inactive account status, and other system-level preferences.

### 3.10.2 User Stories

- As the owner, I can view all configured bank accounts with their storage table names.
- As the owner, I can rename the display label for any bank account without affecting the underlying storage name.
- As the owner, I can toggle any account to inactive so it is excluded from aggregation and analytics without deleting its data.
- As the owner, I can see the most recent transaction date for each account at a glance.

### 3.10.3 Acceptance Criteria

- Settings page lists every active account with: bank name, country, storage table name (editable label), active/inactive toggle, and last transaction date.
- Table names remain exposed and editable in the UI (per stakeholder decision).
- Toggling an account inactive immediately excludes it from global aggregation and analytics.
- Inactive accounts retain all their data and can be reactivated.
- Theme preference (dark/light mode) is persisted to the user profile and restored on login. `[NEW: G7]`
- Settings changes are saved with a confirmation action, not auto-saved.

### 3.10.4 Business Rules

- Deactivating an account does not delete any transaction data.
- The storage table name is the canonical identifier for all backend operations; the display label is purely presentational.

---

## FR-17: Multi-Table Aggregation and Custom Analysis `[EXIST]`

### 3.17.1 Description

An advanced aggregation interface allows the owner to dynamically select multiple transaction tables from any banks and time periods, then view aggregated transactions and category charts across the custom selection with net value tracking per table.

### 3.17.2 User Stories

- As the owner, I can check one or more tables from a sidebar list so I can compose a custom multi-table view.
- As the owner, I can see all transactions from my selected tables in a unified table with source table visibility.
- As the owner, I can navigate to a dedicated category chart view that shows spending patterns across my selected tables.
- As the owner, I can view a category breakdown bar chart across my selected tables showing total amounts per category.
- As the owner, I can see a net value summary per table showing transaction count and running balance.
- As the owner, my table selections are persisted so when I return to this page, my previous selection is restored.

### 3.17.3 Acceptance Criteria

- A right-side panel lists all discoverable transaction tables with checkboxes for multi-selection.
- Buttons for "Select All" and "Deselect All" are available in the panel.
- Aggregated transactions view shows all selected tables' data combined into one table with columns: date, description, amount, category, balance, bank, and source table.
- Transactions are separated into two accordion sections: "Main Transactions" (excluding automatic debits) and "Automatic Debit & Invoice Payments" (filtered for payment-related categories).
- A net value summary card shows each table with: display name, transaction count, and calculated net value (sum of amounts excluding automatic debits).
- A net value chart visualizes balance trends across selected tables over time.
- A dedicated `/global_2/chart` page provides a category bar chart view showing total amounts per category across the selected tables, excluding invoice and payment categories.
- Category chart applies the same table selections from the main page and excludes the same transaction types.
- Table selections persist to browser localStorage and are restored on page load across both the main view and chart view.
- If no tables are selected, a clear prompt guides the user to select tables from the panel.
- A "Refresh Data" button allows the user to manually trigger aggregation recalculation from selected tables.

### 3.17.4 Business Rules

- Table discovery is dynamic; no code changes required to add or remove tables.
- Automatic debit and payment-related transactions (PAGTO DEBITO AUTOMATICO, etc.) are filtered into a separate section for clarity.
- Net value calculation excludes automatic debit transactions to avoid distorting account balances.
- Aggregation queries the selected tables directly; no pre-materialized aggregation tables are required.
- Chart data reflects the same exclusions as the table view (no invoices, payments, or salary/investment transactions).
- The category chart view is accessible via a dedicated route and shares state management with the main aggregation page.

---

## FR-11: Data Export `[NEW: G1]`

### 3.11.1 Description

The owner can export transaction data from any view (per-bank, global, filtered subset) in standard formats for use in external tools or archival purposes.

### 3.11.2 User Stories

- As the owner, I can export any transaction table to CSV so I can open it in a spreadsheet.
- As the owner, I can export any transaction table to XLSX with formatting preserved.
- As the owner, I can export a filtered view (date range, category, bank) rather than the full table.
- As the owner, I can export a monthly summary report as a PDF.

### 3.11.3 Acceptance Criteria

- Export action is available on every transaction table view.
- Formats: CSV, XLSX, and PDF (monthly summary only).
- Exported CSV and XLSX files contain all currently visible columns in the table.
- Filtered/sorted view state is reflected in the export output.
- PDF summary export includes: period, per-account balances, category totals, and net position.
- Export is client-side for CSV/XLSX (no round-trip to server for large exports is preferred).

---

## FR-12: Budget and Spending Goals `[NEW: G2]`

### 3.12.1 Description

The owner can define monthly spending budgets per category and track actual spend against them, with visual progress indicators and variance reporting.

### 3.12.2 User Stories

- As the owner, I can set a monthly budget amount for any spending category.
- As the owner, I can see how much of each budget I have consumed this month.
- As the owner, I can view budget vs actual variance for any historical month.

### 3.12.3 Acceptance Criteria

- Budget management screen lists all categories with: budget amount (editable), current month spent, percentage consumed, and variance.
- Progress bar per category changes colour at configurable thresholds (e.g. amber at 80%, red at 100%).
- Historical budget vs actual comparison is available per month/year selection.
- Budgets are set in the currency of the account they apply to (SEK or BRL).
- No budget set means no target shown (not treated as zero budget).

### 3.12.4 Business Rules

- Budget amounts are per calendar month, not rolling.
- Category spend totals are derived from categorised transactions; uncategorised transactions do not count against any budget.

---

## FR-13: Notifications and Alerts `[NEW: G3]`

### 3.13.1 Description

The system surfaces contextual alerts for conditions that require the owner's attention including uncategorised backlogs, bill payment reminders, budget threshold breaches, and unusual transaction activity.

### 3.13.2 User Stories

- As the owner, I am alerted when I have uncategorised transactions pending so I can maintain clean analytics.
- As the owner, I am alerted when a recurring bill's due date is approaching (configurable days ahead).
- As the owner, I am alerted when spending in any category exceeds its budget threshold.
- As the owner, I can dismiss individual alerts after reviewing them.

### 3.13.3 Acceptance Criteria

- Alerts are displayed in-application (not push notifications or email).
- Alert types: uncategorised transactions, upcoming bill due, budget threshold exceeded, and unusual spend (transaction significantly above category average).
- Alert notification count is visible persistently in the navigation bar.
- Each alert is dismissible; dismissed alerts do not reappear unless the condition reoccurs.
- Bill due alert lead time is configurable in settings (default: 3 days before due day).

### 3.13.4 Business Rules

- Alerts are computed at page load; there is no background processing between sessions.
- A dismissed alert for a bill reactivates the following month.

---

## FR-14: Audit Trail `[NEW: G5]`

### 3.14.1 Description

All modifications to transaction data, category assignments, bill records, and settings are recorded with actor identity, timestamp, and before/after values.

### 3.14.2 User Stories

- As the owner, I can view a history of all changes made to any transaction so I can trace corrections.
- As the owner, I can see when and why a category was changed on any transaction.

### 3.14.3 Acceptance Criteria

- Audit events are recorded for: transaction category change, transaction deletion, bill status change, settings change, and manual category lock/unlock.
- Each audit record contains: entity type, entity ID, field changed, old value, new value, and timestamp.
- Audit log is viewable from a dedicated settings/admin section with date filtering.
- Audit records are append-only and cannot be deleted by the user.

### 3.14.4 Business Rules

- Audit log is for observability, not undo. Rollback is handled separately via backup/restore.
- Automated system actions (category auto-apply, aggregation refresh) are also audited.

---

## FR-15: Data Backup and Restore `[NEW: G6]`

### 3.15.1 Description

The owner can create named snapshots of the database state and restore from any saved snapshot.

### 3.15.2 User Stories

- As the owner, I can create a backup snapshot before any bulk operation so I can recover if something goes wrong.
- As the owner, I can restore from any saved snapshot to undo a bulk import or incorrect change.

### 3.15.3 Acceptance Criteria

- Backup creation is available from the settings page.
- Each backup is named with a timestamp and an optional user-provided label.
- Restore action requires a double-confirmation dialog (destructive operation).
- A backup list shows: name, label, creation date, and approximate row count.
- Restore replaces all current transaction data with the snapshot data.

### 3.15.4 Business Rules

- Backup and restore operate only on transaction tables, not settings or user configuration.
- Maximum of 10 retained backups; oldest is automatically purged when limit is reached unless pinned.

---

## FR-16: Global Transaction Search `[NEW: G8]`

### 3.16.1 Description

A universal search interface allows the owner to find transactions across all banks and all periods by description, category, amount, or date without navigating to specific bank pages.

### 3.16.2 User Stories

- As the owner, I can search by merchant name and see all matching transactions across all banks and years.
- As the owner, I can filter search results by category, date range, amount range, and bank.
- As the owner, I can navigate directly from a search result to the bank page containing the transaction.

### 3.16.3 Acceptance Criteria

- Global search is accessible from the navigation bar on all pages.
- Search queries all accessible transaction tables simultaneously.
- Search supports: free-text description match, category filter, date range filter, amount range filter, and bank filter.
- Results display: date, description, amount, category, bank, and source table.
- Each result links to the transaction's source page in context.
- Search is triggered on input with debouncing (minimum 300 ms delay).

---

# 4. Non-Functional Requirements

## 4.1 Performance

| Requirement                                 | Target                                    |
| ------------------------------------------- | ----------------------------------------- |
| Page initial load                           | < 2 seconds on standard broadband         |
| Transaction table render (up to 2,000 rows) | < 1 second                                |
| Upload processing (up to 5,000 rows)        | < 10 seconds including conflict detection |
| Category suggestion generation              | < 3 seconds                               |
| Global search response                      | < 2 seconds                               |
| Chart rendering                             | < 1.5 seconds                             |

## 4.2 Reliability

- Upload retries: automatic retry up to 2 times with 500 ms delay.
- Failed partial uploads must not leave the database in a half-written state (transactional write or rollback).
- Market price refresh failure for one fund must not fail the entire refresh.

## 4.3 Security

- Authentication via Supabase Auth with Google OAuth exclusively.
- Access control via config-driven allowlist (not hardcoded IDs).
- All secrets (API keys, database credentials) stored in environment variables, never in source code.
- User-supplied content (transaction descriptions, comments) sanitised before rendering.
- All database queries use parameterised statements (no string interpolation).
- Market data fetch is server-side only; no third-party finance API keys exposed to the browser.
- HTTPS enforced in production.
- Session tokens expire and are refreshed via standard OAuth flow.

## 4.4 Scalability

- System is single-user; horizontal scaling is not a primary concern.
- Database table design must support at least 10 years of transaction history without query degradation.
- Search must remain performant as total transaction count grows to 100,000+ rows.

## 4.5 Availability

- Target: 99% availability during active use periods (no SLA for unattended hours).
- Planned maintenance windows acceptable with no formal notification requirement (single user).

## 4.6 Accessibility

- All interactive elements are keyboard navigable.
- Colour is not the sole indicator of status (icons or text labels accompany colour-coded elements).
- Minimum contrast ratio: WCAG AA (4.5:1 for normal text).
- Screen reader support for primary navigation and transaction tables.

## 4.7 Compliance

- No personally identifiable information of third parties is stored.
- Financial data is owned by the user and must be exportable on demand (FR-11).
- No analytics or tracking SDKs that transmit user financial data to third parties.

---

# 5. Data Requirements

## 5.1 Transaction Entity

| Field                | Type              | Constraints                          |
| -------------------- | ----------------- | ------------------------------------ |
| `id`                 | integer           | Primary key, auto-increment          |
| `created_at`         | timestamp         | Auto-set on insert                   |
| `Date`               | date (YYYY-MM-DD) | Required                             |
| `Description`        | text              | Required                             |
| `Amount`             | decimal           | Required                             |
| `Balance`            | decimal           | Optional                             |
| `Category`           | text              | Nullable; updated post-import        |
| `Responsible`        | text              | Nullable                             |
| `Bank`               | text              | Required; bank identifier            |
| `Comment`            | text              | Nullable                             |
| `user_id`            | UUID              | Required; set to authenticated owner |
| `source_table`       | text              | Virtual/derived; not stored          |
| `category_locked`    | boolean           | Default false; set by manual lock    |
| `category_locked_at` | timestamp         | Nullable; set when locked            |

## 5.2 Bill Entity

| Field                    | Type      | Constraints                   |
| ------------------------ | --------- | ----------------------------- |
| `id`                     | integer   | Primary key                   |
| `description`            | text      | Required                      |
| `due_day`                | integer   | 1–31                          |
| `country`                | text      | "Sweden" or "Brazil"          |
| `base_value`             | decimal   | Required                      |
| `[month]_value`          | decimal   | Nullable; 12 fields (jan–dec) |
| `[month]_status`         | boolean   | Default false; 12 fields      |
| `[month]_payment_method` | text      | Nullable; 12 fields           |
| `created_at`             | timestamp | Auto-set                      |
| `updated_at`             | timestamp | Auto-updated                  |

## 5.3 Budget Entity `[NEW]`

| Field        | Type      | Constraints    |
| ------------ | --------- | -------------- |
| `id`         | integer   | Primary key    |
| `category`   | text      | Required       |
| `month`      | integer   | 1–12           |
| `year`       | integer   | Required       |
| `amount`     | decimal   | Required       |
| `currency`   | text      | "SEK" or "BRL" |
| `created_at` | timestamp | Auto-set       |

## 5.4 Audit Log Entity `[NEW]`

| Field           | Type      | Constraints                                      |
| --------------- | --------- | ------------------------------------------------ |
| `id`            | integer   | Primary key                                      |
| `entity_type`   | text      | Required (e.g. "transaction", "bill", "setting") |
| `entity_id`     | text      | Required                                         |
| `field_changed` | text      | Required                                         |
| `old_value`     | text      | Nullable                                         |
| `new_value`     | text      | Nullable                                         |
| `actor`         | text      | Required; user email or "system"                 |
| `timestamp`     | timestamp | Required; auto-set                               |
| `source`        | text      | "user" or "system"                               |

## 5.5 Investment Entity

| Field            | Type      | Constraints                     |
| ---------------- | --------- | ------------------------------- |
| `id`             | text      | Ticker symbol                   |
| `name`           | text      | Fund display name               |
| `country`        | text      | "Sweden" or "Brazil"            |
| `[month]_value`  | decimal   | Monthly NAV; 12 fields per year |
| `last_refreshed` | timestamp | Updated on price refresh        |

## 5.6 Validation Rules

- Transaction `Date` must be a valid calendar date and not more than 5 years in the future.
- Transaction `Amount` must be a number; zero amounts are permitted.
- Bill `due_day` must be 1–28 (to avoid month-length edge cases).
- Category names must not exceed 100 characters.
- Table names must match the expected pattern for each bank (enforced at upload time).

## 5.7 Retention

- Transaction data: no automated expiry; retained indefinitely.
- Audit log: retained indefinitely; not deletable by user.
- Backup snapshots: maximum 10 retained per bank table; oldest non-pinned purged automatically.
- Investment monthly values: retained indefinitely.

---

# 6. Integration Requirements

## 6.1 Supabase (Database and Authentication)

| Aspect                | Requirement                                                 |
| --------------------- | ----------------------------------------------------------- |
| Database              | PostgreSQL via Supabase                                     |
| Auth                  | Supabase Auth with Google OAuth provider                    |
| Query method          | Supabase JS client with parameterised queries               |
| Table discovery       | RPC function exposing all accessible transaction tables     |
| Environment variables | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |

## 6.2 Yahoo Finance (Market Data)

| Aspect           | Requirement                                             |
| ---------------- | ------------------------------------------------------- |
| Purpose          | Fetch current fund/stock prices for investment tracking |
| Access pattern   | Server-side proxy only; never client-side               |
| Endpoint         | Yahoo Finance chart API per ticker symbol               |
| Failure handling | Per-ticker; one failure does not block others           |
| Credentials      | No API key required; proxy handles CORS                 |

## 6.3 Google OAuth

| Aspect                | Requirement                                                             |
| --------------------- | ----------------------------------------------------------------------- |
| Purpose               | Authentication only                                                     |
| Scopes                | Identity (email, profile); no Gmail or Drive scopes                     |
| Environment variables | `NEXT_PUBLIC_GOOGLE_CLIENT_ID`                                          |
| Profile image         | Loaded from Google CDN; `lh3.googleusercontent.com` must be allowlisted |

---

# 7. Operational Requirements

## 7.1 Monitoring and Logging

- Server-side errors are logged to the console with structured context (operation name, entity, error message).
- Upload operations log row counts, retry attempts, and final outcome.
- Category suggestion operations log match corpus size and suggestion counts.
- No external error monitoring service is required (single-user, personal app).

## 7.2 Backup and Recovery

- User-initiated backup and restore via FR-15.
- Environment variables and configuration must be documented in a `.env.example` file maintained in the repository.
- Database schema is version-controlled via migration scripts.

## 7.3 Development and Deployment

- Package manager: pnpm.
- Framework: Next.js (App Router).
- Language: TypeScript (strict mode).
- CSS: Tailwind CSS.
- Component library: shadcn/ui.
- Linting: ESLint with Next.js recommended config.
- Formatting: Prettier.
- Deployment target: any Node.js-compatible hosting environment that supports Next.js server-side rendering.

---

# 8. Open Questions

The following items were not fully resolved during stakeholder review and require clarification before or during development:

| ID    | Question                                                                                                    | Impact |
| ----- | ----------------------------------------------------------------------------------------------------------- | ------ |
| OQ-01 | What is the alert threshold for "unusual spend"? (e.g. 2× category average, or user-configurable?)          | FR-13  |
| OQ-02 | Should budget goals be set per-bank or globally per category across all banks?                              | FR-12  |
| OQ-03 | Should the backup/restore feature target the full database or be selectable per table/bank?                 | FR-15  |
| OQ-04 | Should global search results be paginated or fully loaded? (impacts UX and performance)                     | FR-16  |
| OQ-05 | Should the category learning model use a weighted decay (recent transactions count more) or flat weighting? | FR-05  |
| OQ-06 | Should investment fund configuration (add/remove/rename tickers) be managed in-app or via config file?      | FR-08  |
| OQ-07 | Are there additional banks expected to be added in the near term that require new parsers?                  | FR-03  |

---

# 9. Excluded Functionality

The following features were discovered in the existing codebase and **intentionally excluded** from the new application specification:

| Feature                          | Original location                                                       | Reason for exclusion                               |
| -------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------- |
| Gmail OAuth integration          | `app/email-client/`, `app/api/smart-fetch/`, `lib/utils/emailParser.ts` | Out of scope per stakeholder decision              |
| Email export merge tool          | `app/email-merge/`, `scripts/merge-gmail-exports.js`                    | Dependent on excluded email feature                |
| Smart email file storage         | `lib/utils/emailStorage.ts`, `privat/data/email/`                       | Dependent on excluded email feature                |
| Family finance module            | `app/family/`, family hooks                                             | Out of scope per stakeholder decision              |
| Family analytics charts          | Portions of `app/dashboard/`                                            | Out of scope per stakeholder decision              |
| Code/function analysis tools     | `app/api/function-reports/`, `scripts/scan-functions.js`                | Developer tooling, not user-facing finance feature |
| Apple OAuth sign-in              | `app/auth/login/page.tsx`                                               | Excluded; Google-only per stakeholder decision     |
| Typing animation welcome screen  | `app/welcome/page.tsx`                                                  | Replaced by improved operational welcome page      |
| Hardcoded user ID access control | `components/protected-route.tsx`                                        | Replaced by config-driven allowlist                |

---

# 10. Traceability Matrix

| Requirement             | Source artifact                                                                                                                       | Decision                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| FR-01                   | `app/auth/`, `context/AuthContext.tsx`, `components/protected-route.tsx`                                                              | Included (improved)                  |
| FR-02                   | `app/welcome/page.tsx`                                                                                                                | Included (improved)                  |
| FR-03                   | `app/upload/`, `app/actions/fileActions.ts`, `lib/utils/bankProcessors.ts`                                                            | Included as-is                       |
| FR-04                   | `app/actions/conflictAnalysis.ts`, `components/MergeConflictDialog.tsx`                                                               | Included                             |
| FR-05                   | `app/actions/categoryAnalysis.ts`, `components/CategoryAssignmentDialog.tsx`                                                          | Included (improved)                  |
| FR-06                   | `app/global/`, `components/UpdateAggregatedButton.tsx`                                                                                | Included                             |
| FR-07                   | `app/dashboard/`, `app/monthly-summary/`, bank-specific pages                                                                         | Included (family analytics excluded) |
| FR-08                   | `app/investments/`, `app/api/investments/`, `app/api/yahoo/`                                                                          | Included                             |
| FR-09                   | `app/recurrent/`, `app/types/bill.ts`                                                                                                 | Included                             |
| FR-10                   | `app/profile/`                                                                                                                        | Included                             |
| FR-17                   | `app/global_2/page.tsx`, `app/global_2/chart/page.tsx`, `context/TableSelectionContext.tsx`, `lib/hooks/useAggregatedTransactions.ts` | Included `[EXIST]`                   |
| FR-11                   | _(not present in codebase)_                                                                                                           | New — gap G1                         |
| FR-12                   | _(not present in codebase)_                                                                                                           | New — gap G2                         |
| FR-13                   | _(not present in codebase)_                                                                                                           | New — gap G3                         |
| FR-14                   | _(not present in codebase)_                                                                                                           | New — gap G5                         |
| FR-15                   | _(not present in codebase)_                                                                                                           | New — gap G6                         |
| FR-16                   | _(not present in codebase)_                                                                                                           | New — gap G8                         |
| NFR (theme persistence) | `components/ClientThemeLoader.tsx`                                                                                                    | Improved — gap G7                    |
| NFR (access control)    | `components/protected-route.tsx`                                                                                                      | Improved — gap G4                    |
