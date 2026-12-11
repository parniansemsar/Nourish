# Nourish — Backend engineering handoff

**Contributor:** Lin Khit Lu | CISC 450 Database Design  
**Database:** PostgreSQL on AWS RDS, database `nourish`  
**Work session:** December 7–8, 2026 (local time)

## Changes applied

| Component | Change | Reason |
|---|---|---|
| Inventory trigger | Added `inv_id DESC` after `date_time DESC`; schema-qualified Inventory references | Deterministic selection when timestamps tie; less dependence on search path |
| Inventory timestamp | `now()` → `clock_timestamp()` | Record insertion time rather than transaction start time |
| Inventory and Rescue_item quantity | `REAL` → `NUMERIC(12,2)` | Exact decimal storage to two decimal places |
| Trigger variable | `REAL` → `NUMERIC(12,2)` | Keep arithmetic consistent with column types |
| Enrollment | Four nonnegative CHECK constraints | Reject negative child, adult, senior and total counts |
| Rescues | `partner_id SET NOT NULL` | Require each rescue to reference a partner (existing FK checks validity) |
| Manual inventory | Existing schema accepts new absolute stock estimates | Preserve history without tracking individual household food consumption |

Earlier contribution: added and tested `UNIQUE(phone_no)` on `Neighbor`. Sample data: 153 directly seeded rows plus 14 inventory snapshots, 167 total. Keep the original creation script and final schema documentation consistent with these changes.

## Observed verification results

These results are based on pgAdmin execution screenshots and the contributor's confirmation, not a new independent database connection.

| Test | Observed result |
|---|---|
| Existing apple balance | 40.5 lb, preceding snapshot 25.5 lb; original timestamps were different |
| Two sequential donations in one transaction | 40.5 + 10 + 5 = 55.5 lb; PASS notice and ROLLBACK |
| Timestamp default | `clock_timestamp()` confirmed in information_schema |
| Manual inventory estimate | Temporary 20 lb insert accepted; ROLLBACK; original two apple rows confirmed afterward. Intermediate SELECT result not visible. |
| Data conversion preflight | 14 rows per quantity table; zero rows requiring rounding under the decimal-cast check |
| Data conversion metadata | Both quantity columns numeric, precision 12, scale 2 |
| Decimal trigger arithmetic | 40.50 + 0.10 + 0.20 = 40.80 lb; PASS notice and ROLLBACK |
| Negative household count | `num_children = -1` rejected by `check_children_nonnegative`, SQLSTATE 23514; ROLLBACK |
| Missing donation partner | NULL `partner_id` rejected, SQLSTATE 23502; ROLLBACK |
| Connection | pgAdmin query returned database `nourish`, user `kris`, port 5432 |
| Final row counts | 14 tables, 167 rows matching the seed baseline (last three counts confirmed by contributor) |

Rollbacks preserve records but can advance generated ID sequences. Matching row counts do not prove every stored value is unchanged.

## Application integration notes

- Current inventory is the latest absolute balance per food, not the sum of historical balances. Use timestamp and inventory ID as ordering keys. Manual inventory counts should INSERT a new absolute nonnegative estimate, not overwrite old rows or insert a negative delta as if it were a balance.
- For donations, insert the rescue and its items within one transaction. The existing AFTER INSERT trigger adds donated amounts to inventory. Editing/deleting rescue items is not automatically reconciled by that trigger.
- Verify how the application driver returns NUMERIC (some drivers return strings or decimal objects); normalize explicitly before formatting, aggregating or JSON serialization as appropriate.
- Validate partner IDs and enrollment counts on the server; handle constraint failures with useful messages.
- Configure connection credentials only in server-side environment variables. Obtain the RDS endpoint and authorized credentials privately; use TLS with certificate verification. Prefer a limited-permission application account. Never commit passwords or full credential-bearing connection strings.
- Successful local pgAdmin access does not establish connectivity from the deployed Vercel backend. Verify deployment networking and security group access without opening PostgreSQL to the entire internet.

## Remaining checks / limitations

- End-to-end deployed application connectivity and feature compatibility are not verified here. Check donation submission, current inventory display, manual inventory update, and enrollment.
- Concurrent donations/manual estimates can still race. The sequential tests do not establish concurrency safety; coordinate locking before production use.
- Inventory.date_time is nullable; the applied trigger does not explicitly handle NULL timestamps (DESC sorts NULL first). Check for NULLs and agree on NOT NULL or NULLS LAST if needed. Do not apply undocumented changes on the shared database.
- Nonnegative household checks allow NULLs unless separate NOT NULL constraints exist and do not enforce total = sum. Only the child count constraint was individually negative-tested.
- The 2-decimal precision policy and deployed driver's compatibility should be confirmed with the team.
- Full restore testing and backup validation remain pending. The earlier sample-data export excludes Inventory intentionally; it is not a full backup.

## Repository handoff

- `migrations/002_database_integrity.sql`: migration documenting the additional database integrity improvements. Review with the team; do not rerun on the shared AWS database.
- `nourish_backend_verification.sql`: read-only checks for metadata, constraints, counts and latest inventory; reconstructed for handoff, not independently executed as a consolidated script.
- `nourish_backend_handoff.md`: change log, observed tests and limitations.

Suggested commit: `fix(db): improve inventory precision and enforce data constraints`

The team should reconcile its canonical schema and ER diagram, review the changes in a pull request, and append the actual coding-related AI interactions to the required AI prompts log (with credentials redacted). This handoff is not the full AI interaction record or the human-written course reflection.
