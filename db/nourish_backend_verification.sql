-- Nourish | Read-only post-migration verification
-- Run queries individually in pgAdmin to view each result.
-- Counts are the observed sample-data baseline, not permanent business rules.

SELECT table_name, column_name, data_type, numeric_precision, numeric_scale,
       is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
AND ((table_name IN ('Inventory','Rescue_item') AND column_name = 'quantity')
     OR (table_name = 'Inventory' AND column_name = 'date_time')
     OR (table_name = 'Rescues' AND column_name = 'partner_id'))
ORDER BY table_name, column_name;

SELECT tgname, pg_get_triggerdef(oid), pg_get_functiondef(tgfoid)
FROM pg_trigger
WHERE tgrelid = 'public."Rescue_item"'::regclass AND NOT tgisinternal;

SELECT conname, convalidated, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid IN ('public."Enrollment"'::regclass, 'public."Neighbor"'::regclass)
  AND contype IN ('c','u')
ORDER BY conname;

WITH counts AS (
    SELECT 'Partners' AS table_name, 5 AS expected, COUNT(*) AS actual FROM public."Partners"
    UNION ALL SELECT 'Food_Types', 12, COUNT(*) FROM public."Food_Types"
    UNION ALL SELECT 'Culture', 6, COUNT(*) FROM public."Culture"
    UNION ALL SELECT 'Neighbor', 10, COUNT(*) FROM public."Neighbor"
    UNION ALL SELECT 'Volunteers', 6, COUNT(*) FROM public."Volunteers"
    UNION ALL SELECT 'Enrollment', 11, COUNT(*) FROM public."Enrollment"
    UNION ALL SELECT 'Proxy', 8, COUNT(*) FROM public."Proxy"
    UNION ALL SELECT 'Neighbor_Cultures', 15, COUNT(*) FROM public."Neighbor_Cultures"
    UNION ALL SELECT 'Cultural_Foods', 24, COUNT(*) FROM public."Cultural_Foods"
    UNION ALL SELECT 'Neighbor_Sign_In', 21, COUNT(*) FROM public."Neighbor_Sign_In"
    UNION ALL SELECT 'Volunteer_Visits', 13, COUNT(*) FROM public."Volunteer_Visits"
    UNION ALL SELECT 'Rescues', 8, COUNT(*) FROM public."Rescues"
    UNION ALL SELECT 'Rescue_item', 14, COUNT(*) FROM public."Rescue_item"
    UNION ALL SELECT 'Inventory', 14, COUNT(*) FROM public."Inventory"
)
SELECT table_name, expected, actual, actual = expected AS matches_baseline FROM counts
UNION ALL SELECT 'TOTAL', SUM(expected), SUM(actual), BOOL_AND(actual = expected) FROM counts;

-- Latest inventory balance per food; never sum the historical balance rows.
-- NULLS LAST is defensive because the date_time column is currently nullable.
SELECT DISTINCT ON (i.food_id)
    i.food_id, f.name, i.quantity, i.date_time, i.inv_id
FROM public."Inventory" i
JOIN public."Food_Types" f ON f.food_id = i.food_id
ORDER BY i.food_id, i.date_time DESC NULLS LAST, i.inv_id DESC;

SELECT COUNT(*) AS null_inventory_timestamps FROM public."Inventory" WHERE date_time IS NULL;
SELECT COUNT(*) AS missing_partners FROM public."Rescues" WHERE partner_id IS NULL;
SELECT COUNT(*) AS negative_household_records FROM public."Enrollment"
WHERE num_children < 0 OR num_adults < 0 OR num_seniors < 0 OR total_num_people < 0;
