# FINKER - Software Backend Specification

Version: 1.0
Date: 2026-07-01
Status: Draft for planning
Scope Source: REQUIREMENTS_SPECIFICATION.md + UI_BLUEPRINT_IMPLEMENTATION.md

---

## 1. Purpose

This document defines the target backend architecture and behavior for the future FINKER application, focused on how each future page interacts with backend services and data.

It is implementation-planning oriented and does not mirror current frontend folder structures.

---

## 2. Backend Architecture Overview

### 2.1 Layers

1. API Layer

- Authenticated and public HTTP endpoints.
- Input validation and request context resolution.
- No business logic beyond orchestration.

2. Service Layer

- Business workflows (ingestion, conflicts, category learning, aggregation, analytics, investments, bills, settings, alerts, audit, backup).
- Transaction boundaries and retries.

3. Repository/Data Access Layer

- Parameterized Supabase/PostgreSQL queries.
- RPC calls where dynamic table discovery is required.
- No page-specific rules.

4. Cross-Cutting Modules

- AuthN/AuthZ
- Validation
- Logging/Telemetry
- Error mapping
- Audit event writer

### 2.2 Core Data Sources

1. Transaction tables (dynamic, discovered via RPC):

- Used for upload, transaction pages, global views, analytics, search.

2. Domain tables:

- recurring bills
- investments
- settings/profile
- budgets (phase 2)
- alerts state (phase 2)
- audit log (phase 2)
- backup snapshots metadata (phase 2)

3. External integration:

- Yahoo Finance proxy (server-side only)

### 2.3 Security Principles

1. Google OAuth only.
2. Config-driven allowlist for owner account access.
3. All protected endpoints require authenticated owner context.
4. No hardcoded user IDs in service logic.
5. No filesystem business persistence for finance domain state.

### 2.4 Current Supabase Inventory Snapshot (User-Provided)

Snapshot date: 2026-07-01
Source: user-provided information_schema.tables output for schema public.

The currently reported public-table inventory (visible rows provided) includes the following families and standalone tables.

1. AM family (21 tables)

- AM_2024
- AM_202501 through AM_202512
- AM_202601 through AM_202607
- AM_ALL

2. HB family (17 tables)

- HB_2025
- HB_202501 through HB_202512
- HB_202601 through HB_202603
- HB_ALL

3. INACC family (14 tables)

- INACC_202411
- INACC_202412
- INACC_202501 through INACC_202512

4. INMCPDF family (14 tables)

- INMCPDF_202411
- INMCPDF_202412
- INMCPDF_202501 through INMCPDF_202512

5. INMC family (14 visible tables in provided snapshot)

- INMC_202401 through INMC_202412
- INMC_202501
- INMC_202502

6. B3 family (12 tables)

- B3_202501 through B3_202512

7. Brazil aggregate/inter tables (8 tables)

- BR_Inter_all_data
- BR_Inter_all_data_duplicate
- Brasil_transactions_agregated_2024
- Brasil_transactions_agregated_2024_duplicate
- Brasil_transactions_agregated_2025
- Brasil_transactions_agregated_2025_duplicate
- Brasil_transactions_agregated_2024 and Brasil_transactions_agregated_2025 are primary yearly aggregate tables.

8. Standalone non-family tables (2 tables)

- Amanda
- DEV

9. Data hygiene observations from snapshot

- Duplicate-named variants exist and should be tracked for deprecation or archival policy:
  - BR_Inter_all_data_duplicate
  - Brasil_transactions_agregated_2024_duplicate
  - Brasil_transactions_agregated_2025_duplicate
- Monthly shard pattern and all-year aggregate pattern coexist; rebuild/process ownership should remain explicit per family.

10. Scope note

- This inventory section reflects only schema public entries that were provided in the snapshot.
- Supabase auth schema objects (for example auth.users) are not part of this list.

---

## 3. Backend Domains and Services (Separated)

### 3.1 Authentication Backend

1. AuthAccessService

- Session validation, allowlist decision, unauthorized handling metadata.
- Auth gateway behavior for APP-002, APP-003, and protected page access.

### 3.2 Financial Data Backend

1. IngestionService

- Parser dispatch by bank.
- Transaction normalization.
- Transactional write orchestration.

2. ConflictService

- Duplicate detection with 4 confidence levels.
- Resolution decision application.

3. CategoryLearningService

- Suggestion generation from historical corpus.
- Confidence and explainability.
- Auto-apply safety rules and lock protection.

4. AggregationService

- Country/global/custom aggregation over selected tables.
- Refresh recomputation and source lineage.

5. AnalyticsService

- KPI and chart datasets by scope/page.

6. InvestmentsService

- CRUD funds.
- Monthly NAV updates.
- Server-side Yahoo refresh with per-ticker fault isolation.

7. RecurringBillsService

- Year matrix CRUD.
- Per-month status, payment method, and override updates.

8. SettingsService

- Account label and active flag management.
- Theme and alert lead-time save flow.

9. AlertsService (Phase 2)

- Compute active alerts on page load.
- Dismiss and reactivation rules.

10. AuditService (Phase 2)

- Append-only event recording and query.

11. BackupRestoreService (Phase 2)

- Snapshot create/list/pin/purge.
- Restore workflow with impact + dual confirmation.

12. ExportService (Phase 2)

- CSV/XLSX/PDF generation by scope.

---

## 4. Page-by-Page Backend Behavior

This section explains how each future page should work with backend services.

### 4.1 Public and Auth Entry

#### APP-001 Landing Page

- Backend dependency: none mandatory for render.
- Optional read-only config endpoint for marketing copy/banks list if needed.

#### APP-002 Sign In Gateway

- Calls AuthAccessService for session state and redirect decision.
- Redirects to APP-101 on authorized owner session.
- Redirects to APP-003 on signed-in unauthorized session.

#### APP-003 Unauthorized

- Reads signed-in email from auth context.
- Switch account uses auth sign-out endpoint.

#### APP-004 Request Access/Contact

- Public endpoint receives request payload (email/message).
- Backend validates email format and stores/sends contact request.

### 4.2 Launch and Dashboard

#### APP-101 Welcome Launchpad

- Checklist state and first-run indicators from IngestionService + SettingsService session/profile state.
- Last import summary from ingestion log table.
- Data health metrics from AggregationService/AnalyticsService rollups.

#### APP-102 Financial Dashboard

- AnalyticsService returns KPI cards and chart datasets by selected date range.
- Backend includes data-source/date-range metadata per widget.

#### APP-103 Monthly Summary

- AnalyticsService returns year matrix (12 months, multi-account totals).
- Export action invokes ExportService (PDF context).

### 4.3 Ingestion and Transactions

#### APP-104 Statement Upload Workspace

- Reads supported bank metadata from parser registry endpoint.
- Shows recent uploads from ingestion log query.
- Launches WIZ-301.

#### WIZ-301 Upload Wizard

Step 1: get supported source config.
Step 2: upload file(s) to parser endpoint with selected bank.
Step 3: parse preview endpoint returns first rows + warnings.
Step 4: ConflictService analyze endpoint; decision commit endpoint.
Step 5: CategoryLearningService suggestions + decision commit endpoint.
Final: IngestionService transactional write commit + summary.

#### MOD-201 Duplicate Conflict Resolution

- ConflictService decisions API supports row/bulk actions.

#### MOD-202 Category Assignment Queue

- CategoryLearningService suggestion + override + lock operations.

#### MOD-203 Clear Table Confirmation

- IngestionService destructive clear endpoint with typed confirmation token.

#### APP-107 Account Transactions (Template)

- Transaction query endpoint by source table with filter/sort/pagination.
- Inline category/comment update endpoint.
- Category lock/unlock endpoint.
- Export action via ExportService.

#### APP-108 Unified Global Transactions

- AggregationService global query endpoint with filters and grouped sections.
- Refresh endpoint recomputes aggregation from source tables.

#### APP-109 Custom Multi-Table Aggregation

- Table discovery endpoint (RPC backed).
- Multi-table aggregated query endpoint.
- Net value summary endpoint (automatic debit exclusions).
- Refresh endpoint recomputes from selected tables.

#### APP-110 Custom Multi-Table Category Chart

- Category totals endpoint for selected tables with exclusion rules.
- Optional image export endpoint in phase 2.

### 4.4 Analytics Templates

#### APP-111 Account Analytics (Template)

- AnalyticsService endpoints by account and period for overview/categories/trends tabs.

#### APP-112 Global Analytics (Phase 2)

- Comparative analytics endpoint by selected active banks.

### 4.5 Finance Operations

#### APP-113 Investments

- Fund list endpoint with current value and monthly values.
- Refresh endpoint triggers InvestmentsService + Yahoo proxy.
- Cell update endpoint for monthly NAV values.
- CRUD endpoints for fund records.

#### MOD-209 Add/Edit Investment Fund

- Create/update/delete fund endpoints with validation.

#### APP-114 Recurring Bills

- Bills matrix endpoint by year.
- Per-cell update endpoint for paid status/payment method/month override.
- CRUD endpoints for bill rows.

#### MOD-208 Add/Edit Bill

- Create/update bill endpoint with due-day and country validation.

### 4.6 Settings and Admin

#### APP-118 Profile and Settings

- Account mapping endpoint (labels, status, last tx date).
- Save endpoint accepts pending changes as explicit batch.
- Theme and alert lead-time persisted in profile/settings tables.

#### MOD-205 Save Settings Confirmation

- Confirm endpoint writes staged settings and returns change summary.

#### APP-116 Alerts Center (Phase 2)

- AlertsService compute endpoint on load.
- Dismiss single/bulk endpoints.
- Deep-link metadata endpoint per alert entity.

#### APP-119 Audit Trail (Phase 2)

- Audit query endpoint with date/entity/source filters.
- Diff payload in response per expanded row.

#### APP-120 Backup and Restore (Phase 2)

- Snapshot list/create/pin endpoints.
- Restore wizard endpoints for preview, confirm, execute, and status.

#### WIZ-302 + MOD-206 + MOD-207

- Restore pipeline endpoints enforce step ordering and typed confirmation.

### 4.7 System Pages

#### APP-901 Not Found

- No dedicated backend required.
- Optional auth-aware redirect helper endpoint.

#### APP-902 Unexpected Error

- Error ID generation and safe error payload mapping.

#### APP-903 Offline (Phase 2)

- Client connectivity detection; backend unaffected except retries.

---

## 5. Proposed API Surface (High-Level)

### 5.1 Authentication Backend APIs

- POST /api/auth/google/start
- GET /api/auth/session
- POST /api/auth/signout

### 5.2 Financial Data Backend APIs

#### Ingestion

- GET /api/ingestion/sources
- POST /api/ingestion/parse-preview
- POST /api/ingestion/conflicts/analyze
- POST /api/ingestion/conflicts/resolve
- POST /api/ingestion/categories/suggest
- POST /api/ingestion/categories/resolve
- POST /api/ingestion/commit
- GET /api/ingestion/recent
- POST /api/ingestion/clear-table

#### Transactions and Aggregation

- GET /api/transactions/table
- PATCH /api/transactions/:id
- PATCH /api/transactions/:id/category-lock
- GET /api/aggregation/global
- POST /api/aggregation/refresh
- GET /api/aggregation/custom
- GET /api/aggregation/custom/category-chart
- GET /api/tables/discovery

#### Analytics

- GET /api/analytics/dashboard
- GET /api/analytics/monthly-summary
- GET /api/analytics/account
- GET /api/analytics/global

#### Investments

- GET /api/investments/funds
- POST /api/investments/funds
- PATCH /api/investments/funds/:id
- DELETE /api/investments/funds/:id
- POST /api/investments/refresh
- PATCH /api/investments/funds/:id/monthly-values

#### Bills

- GET /api/bills?year=YYYY
- POST /api/bills
- PATCH /api/bills/:id
- DELETE /api/bills/:id
- PATCH /api/bills/:id/month/:monthKey

#### Settings

- GET /api/settings/profile
- PATCH /api/settings/profile
- GET /api/settings/accounts
- POST /api/settings/confirm-save

#### Phase 2 Extensions

- GET /api/alerts
- POST /api/alerts/dismiss
- GET /api/audit
- GET /api/backup/snapshots
- POST /api/backup/snapshots
- PATCH /api/backup/snapshots/:id/pin
- POST /api/backup/restore/preview
- POST /api/backup/restore/confirm
- POST /api/backup/restore/execute
- GET /api/backup/restore/status/:id
- POST /api/export

---

## 6. Data Ownership and Auditing Rules

1. Every mutating endpoint writes audit events (phase 2 mandatory).
2. user_id is derived from auth context, not request body.
3. source_table lineage is preserved for aggregated views and exports.

---

## 7. Error Model

1. Validation error: 400 with field-level details.
2. Unauthorized: 401.
3. Forbidden (not allowlisted owner): 403.
4. Not found: 404.
5. Conflict/duplicate state transition issues: 409.
6. Server errors: 500 with non-sensitive error id.

---

## 8. Non-Goals

1. No Gmail/email smart-fetch backend features.
2. No developer function-report APIs.
3. No family/multi-user collaboration domain.

---

## 9. Traceability

1. SRS: REQUIREMENTS_SPECIFICATION.md
2. UI blueprint: UI_BLUEPRINT_IMPLEMENTATION.md
3. Architecture map: app-map.html
