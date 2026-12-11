-- 002: Improve inventory precision and enforce database integrity.
-- Apply after 001_fix_inventory_trigger.sql on a compatible development database.
-- The core schema changes were already applied to shared AWS RDS on Dec 7, 2026.
-- The function-level search_path setting is retained from migration 001 here;
-- it was not explicitly configured in the live migration session.
-- Do not rerun on shared AWS. This is a one-time migration, not idempotent.
-- Do not rerun 001 after 002: it would restore the REAL trigger variable.
-- Before applying elsewhere, back up data, check quantity range/rounding and
-- application NUMERIC compatibility, and coordinate a maintenance window.
-- The earlier Neighbor phone uniqueness change is separate; verify base schema.

BEGIN;
SET LOCAL lock_timeout = '5s';

ALTER TABLE public."Inventory"
    ALTER COLUMN date_time SET DEFAULT clock_timestamp(),
    ALTER COLUMN quantity TYPE NUMERIC(12,2)
        USING quantity::NUMERIC(12,2);

ALTER TABLE public."Rescue_item"
    ALTER COLUMN quantity TYPE NUMERIC(12,2)
        USING quantity::NUMERIC(12,2);

-- Existing AFTER INSERT trigger add_donated_food_to_inventory is retained.
CREATE OR REPLACE FUNCTION public.add_rescue_items_to_inventory()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
DECLARE
    current_quantity NUMERIC(12,2);
BEGIN
    SELECT quantity INTO current_quantity
    FROM public."Inventory"
    WHERE food_id = NEW.food_id
    ORDER BY date_time DESC, inv_id DESC
    LIMIT 1;

    IF current_quantity IS NULL THEN
        current_quantity := 0;
    END IF;

    INSERT INTO public."Inventory" (food_id, quantity)
    VALUES (NEW.food_id, current_quantity + NEW.quantity);
    RETURN NEW;
END;
$function$;

ALTER TABLE public."Enrollment"
    ADD CONSTRAINT check_children_nonnegative CHECK (num_children >= 0),
    ADD CONSTRAINT check_adults_nonnegative CHECK (num_adults >= 0),
    ADD CONSTRAINT check_seniors_nonnegative CHECK (num_seniors >= 0),
    ADD CONSTRAINT check_total_people_nonnegative CHECK (total_num_people >= 0);

ALTER TABLE public."Rescues"
    ALTER COLUMN partner_id SET NOT NULL;

COMMIT;
-- If execution fails and the transaction is left open, issue ROLLBACK separately.
-- This migration does not add an adjustment table: staff can insert a new
-- absolute Inventory.quantity estimate using the existing schema.
