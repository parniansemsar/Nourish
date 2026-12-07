-- 001: Fix the rescue-to-inventory trigger.  (PROPOSED - review with the team before running)
--
-- Problem 1: the trigger finds the current balance with ORDER BY date_time DESC
--   only. Rows inserted in the same transaction share the same now() timestamp
--   (all 14 seed rows do), so it can pick an OLD balance. Example seen in testing:
--   apples were 40.5 lb, a 10 lb donation produced 35.5 lb instead of 50.5 lb.
--   Fix: break ties with inv_id DESC (the same rule the test script uses).
--
-- Problem 2: the function refers to "Inventory" without the public. schema, so
--   restoring nourish_sample_data.sql (which clears search_path) fails.
--   Fix: qualify the table and pin the function's search_path.
--
-- Safe to run more than once. It does not change any existing rows.

CREATE OR REPLACE FUNCTION public.add_rescue_items_to_inventory()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
    current_quantity REAL;
BEGIN
    -- Latest running balance for this food (newest snapshot wins ties).
    SELECT quantity
    INTO current_quantity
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
$$;

-- The trigger itself (add_donated_food_to_inventory) already points at this
-- function, so it does not need to be recreated.
