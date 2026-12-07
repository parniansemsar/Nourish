CREATE TABLE "Partners" (
  "partner_id" SERIAL PRIMARY KEY,
  "name" TEXT NOT NULL
);


CREATE TABLE "Food_Types" (
  "food_id" SERIAL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "is_organic" BOOL
);


CREATE TABLE "Inventory" (
  "inv_id" SERIAL PRIMARY KEY,
  "date_time" TIMESTAMPTZ DEFAULT NOW(),
  "food_id" INT NOT NULL,
  "quantity" REAL NOT NULL,
  CONSTRAINT "FK_Inventory_food_id"
    FOREIGN KEY (food_id)
      REFERENCES "Food_Types"("food_id")
);


CREATE TABLE "Rescues" (
  "rescue_id" SERIAL PRIMARY KEY,
  "partner_id" INT,
  "date_time" TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT "FK_Rescues_partner_id"
    FOREIGN KEY (partner_id)
		REFERENCES "Partners"("partner_id")
);


CREATE TABLE "Rescue_item" (
  "rescue_id" INT NOT NULL,
  "food_id" INT NOT NULL,
  "quantity" REAL NOT NULL,
  PRIMARY KEY (rescue_id, food_id),
  CONSTRAINT "FK_Rescue_item_rescue_id"
    FOREIGN KEY (rescue_id)
      REFERENCES "Rescues"(rescue_id),
  CONSTRAINT "FK_Rescue_item_food_id"
    FOREIGN KEY (food_id)
      REFERENCES "Food_Types"(food_id)
);


-- Rescue Trigger
CREATE OR REPLACE FUNCTION add_rescue_items_to_inventory()
RETURNS TRIGGER
AS $$
DECLARE
    current_quantity REAL;
	BEGIN

	-- Grab current amount of food in inventory
	    SELECT quantity
	    INTO current_quantity
	    FROM "Inventory"
	    WHERE food_id = NEW.food_id
	    ORDER BY date_time DESC
	    LIMIT 1;
	
	    IF current_quantity IS NULL THEN
	        current_quantity := 0;
	    END IF;
	
	    INSERT INTO "Inventory"(food_id, quantity)
	    VALUES (
	        NEW.food_id,
	        current_quantity + NEW.quantity
	    );
	
	    RETURN NEW;
	
	END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER add_donated_food_to_inventory
AFTER INSERT ON "Rescue_item"
FOR EACH ROW
EXECUTE FUNCTION add_rescue_items_to_inventory();


CREATE TABLE "Neighbor" (
  "household_id" SERIAL PRIMARY KEY,
  "fname" TEXT NOT NULL,
  "lname" TEXT,
  "phone_no" TEXT NOT NULL,
  "immunocomp" BOOL
);

CREATE TABLE "Neighbor_Sign_In" (
  "household_id" INT,
  "date" DATE,
  "first_sign_in" BOOL,
  PRIMARY KEY(household_id, date),
  CONSTRAINT "FK_Neighbor_Sign_In_household_id"
    FOREIGN KEY (household_id)
      REFERENCES "Neighbor"(household_id)
);


CREATE TABLE "Enrollment" (
  "enroll_id" SERIAL PRIMARY KEY,
  "date" DATE NOT NULL,
  "household_id" INT NOT NULL,
  "num_children" INT,
  "num_adults" INT,
  "num_seniors" INT,
  "total_num_people" INT,
  "zipcode" TEXT,
  CONSTRAINT "FK_Enrollment_household_id"
    FOREIGN KEY (household_id)
      REFERENCES "Neighbor"(household_id)
);


CREATE TABLE "Culture" (
  "culture_id" SERIAL PRIMARY KEY,
  "name" TEXT NOT NULL
);


CREATE TABLE "Neighbor_Cultures" (
  "household_id" INT,
  "culture_id" INT,
  PRIMARY KEY (household_id, culture_id),
  CONSTRAINT "FK_Neighbor_Cultures_household_id"
    FOREIGN KEY (household_id)
      REFERENCES "Neighbor"(household_id),
  CONSTRAINT "FK_Neighbor_Cultures_culture_id"
	FOREIGN KEY (culture_id)
	  REFERENCES "Culture"(culture_id)
);


CREATE TABLE "Proxy" (
  "household_id" INT,
  "fname" TEXT,
  "lname" TEXT,
  PRIMARY KEY(household_id, fname, lname),
  CONSTRAINT "FK_Proxy_household_id"
    FOREIGN KEY (household_id)
      REFERENCES "Neighbor"(household_id)
);


CREATE TABLE "Cultural_Foods" (
  "culture_id" INT,
  "food_id" INT,
  PRIMARY KEY (culture_id, food_id),
  CONSTRAINT "FK_Cultural_Foods_culture_id"
    FOREIGN KEY (culture_id)
      REFERENCES "Culture"(culture_id),
  CONSTRAINT "FK_Cultural_Foods_food_id"
    FOREIGN KEY (food_id)
      REFERENCES "Food_Types"(food_id)
);


CREATE TABLE "Volunteers" (
  "v_id" SERIAL PRIMARY KEY,
  "fname" TEXT NOT NULL,
  "lname" TEXT,
  "phone_num" TEXT,
  "email" TEXT
);


CREATE TABLE "Volunteer_Visits" (
  "v_id" INT,
  "date" DATE DEFAULT CURRENT_DATE,
  "hours" REAL,
  PRIMARY KEY(v_id, "date"),
  CONSTRAINT "FK_Volunteer_Visits_v_id"
    FOREIGN KEY (v_id)
      REFERENCES "Volunteers"(v_id)
);
