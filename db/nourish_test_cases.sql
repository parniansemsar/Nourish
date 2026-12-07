-- Nourish | Database test cases
-- Reconstructed from the pgAdmin checks performed on November 30, 2026.
-- Run in the Nourish database after the sample data has been loaded.
-- Sections 1-8 are read-only. Run them one at a time to inspect each result.
-- Expected sample-data results are not guarantees of future application behavior.

-- 1. Table population: expected counts for the original sample dataset.
SELECT 'Partners' AS table_name, COUNT(*) AS actual, 5 AS expected FROM public."Partners"
UNION ALL SELECT 'Food_Types', COUNT(*), 12 FROM public."Food_Types"
UNION ALL SELECT 'Culture', COUNT(*), 6 FROM public."Culture"
UNION ALL SELECT 'Neighbor', COUNT(*), 10 FROM public."Neighbor"
UNION ALL SELECT 'Volunteers', COUNT(*), 6 FROM public."Volunteers"
UNION ALL SELECT 'Enrollment', COUNT(*), 11 FROM public."Enrollment"
UNION ALL SELECT 'Proxy', COUNT(*), 8 FROM public."Proxy"
UNION ALL SELECT 'Neighbor_Cultures', COUNT(*), 15 FROM public."Neighbor_Cultures"
UNION ALL SELECT 'Cultural_Foods', COUNT(*), 24 FROM public."Cultural_Foods"
UNION ALL SELECT 'Neighbor_Sign_In', COUNT(*), 21 FROM public."Neighbor_Sign_In"
UNION ALL SELECT 'Volunteer_Visits', COUNT(*), 13 FROM public."Volunteer_Visits"
UNION ALL SELECT 'Rescues', COUNT(*), 8 FROM public."Rescues"
UNION ALL SELECT 'Rescue_item', COUNT(*), 14 FROM public."Rescue_item"
UNION ALL SELECT 'Inventory', COUNT(*), 14 FROM public."Inventory";

-- 2. Inventory trigger reconciliation.
-- Expected: 12 PASS rows for the original dataset (zero starting stock,
-- no manual inventory changes or distribution adjustments).
-- Inventory holds running balances, so do not SUM its historical rows.
WITH donations AS (
    SELECT food_id, SUM(quantity) AS total_donated
    FROM public."Rescue_item"
    GROUP BY food_id
), latest_inventory AS (
    SELECT DISTINCT ON (food_id) food_id, quantity
    FROM public."Inventory"
    ORDER BY food_id, date_time DESC, inv_id DESC
)
SELECT f.name AS food, d.total_donated,
       i.quantity AS current_inventory,
       CASE WHEN d.total_donated = i.quantity THEN 'PASS'
            ELSE 'FAIL' END AS test_result
FROM public."Food_Types" f
LEFT JOIN donations d ON f.food_id = d.food_id
LEFT JOIN latest_inventory i ON f.food_id = i.food_id
ORDER BY f.food_id;

-- 3. Enrollment date eligibility on the original test date.
-- Expected: 9 Eligible, 1 Ineligible (household 9).
-- This checks enrollment recency only, not all possible eligibility criteria.
SELECT n.household_id, n.fname, n.lname,
       MAX(e.date) AS latest_enrollment,
       CASE WHEN MAX(e.date) BETWEEN DATE '2026-11-30' - INTERVAL '1 year'
                                AND DATE '2026-11-30'
            THEN 'Eligible' ELSE 'Ineligible' END AS enrollment_status
FROM public."Neighbor" n
LEFT JOIN public."Enrollment" e ON n.household_id = e.household_id
GROUP BY n.household_id, n.fname, n.lname
ORDER BY n.household_id;

-- 4. Duplicate household phone numbers. Expected: zero rows.
SELECT phone_no, COUNT(*) AS occurrences
FROM public."Neighbor"
GROUP BY phone_no
HAVING COUNT(*) > 1;

-- 5. Invalid household size records. Expected: zero rows.
SELECT * FROM public."Enrollment"
WHERE total_num_people IS DISTINCT FROM
      (num_children + num_adults + num_seniors)
   OR num_children < 0 OR num_adults < 0 OR num_seniors < 0
   OR num_children IS NULL OR num_adults IS NULL OR num_seniors IS NULL
   OR total_num_people IS NULL;

-- 6. Multiple visits in the same Monday-start calendar week.
-- Expected: zero rows. This checks existing records, not enforcement.
SELECT household_id, DATE_TRUNC('week', date)::date AS week_start,
       COUNT(*) AS total_visits
FROM public."Neighbor_Sign_In"
GROUP BY household_id, DATE_TRUNC('week', date)
HAVING COUNT(*) > 1;

-- 7. Visits without an enrollment valid on the visit date.
-- Expected: zero rows. This checks existing records, not enforcement.
SELECT s.household_id, s.date AS visit_date
FROM public."Neighbor_Sign_In" s
WHERE NOT EXISTS (
    SELECT 1 FROM public."Enrollment" e
    WHERE e.household_id = s.household_id
      AND e.date <= s.date
      AND e.date >= s.date - INTERVAL '1 year'
);

-- 8. Constraint inventory. Expected at time of testing:
-- 14 primary keys, 12 foreign keys, 1 unique constraint, no CHECK constraints.
-- This is a schema inspection rather than a test of every constraint.
SELECT conrelid::regclass AS table_name, conname AS constraint_name,
       CASE contype WHEN 'p' THEN 'PRIMARY KEY' WHEN 'f' THEN 'FOREIGN KEY'
                    WHEN 'u' THEN 'UNIQUE' WHEN 'c' THEN 'CHECK' END AS constraint_type,
       pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE connamespace = 'public'::regnamespace
  AND contype IN ('p', 'f', 'u', 'c')
ORDER BY table_name, constraint_type;

-- 9. Negative tests previously performed successfully in pgAdmin.
-- Kept as comments so executing this file cannot insert records.
-- Run individually only in a test database; run ROLLBACK separately after
-- an expected error, since execution may stop before the rollback statement.

-- 9a. Duplicate household phone: expected SQLSTATE 23505,
-- unique_neighbor_phone. Original test used generated household_id.
-- BEGIN;
-- INSERT INTO public."Neighbor" (fname, lname, phone_no, immunocomp)
-- VALUES ('Test', 'Duplicate', '651-555-0101', FALSE);
-- ROLLBACK;
-- Verified afterward: 10 neighbors remained.

-- 9b. Invalid rescue partner: expected SQLSTATE 23503,
-- FK_Rescues_partner_id.
-- BEGIN;
-- INSERT INTO public."Rescues" (partner_id, date_time) VALUES (-1, NOW());
-- ROLLBACK;
-- Verified afterward: 8 rescues remained.

-- 9c. Duplicate partner primary key: expected SQLSTATE 23505, Partners_pkey.
-- BEGIN;
-- INSERT INTO public."Partners" (partner_id, name)
-- VALUES (1, 'Test Duplicate Partner');
-- ROLLBACK;
-- Verified afterward: 5 partners remained.

-- Note: PostgreSQL sequences can advance even when inserts are rolled back.
-- Schema change made during testing (already applied; do not rerun blindly):
-- ALTER TABLE public."Neighbor"
-- ADD CONSTRAINT unique_neighbor_phone UNIQUE (phone_no);
