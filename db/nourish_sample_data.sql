--
-- PostgreSQL database dump
--

\restrict f9aewJMIR6hk7oCuHHoOJ0b4MbOPKIc86ScYHYhBEygcV14PlJdi1YUzBpWGhsv

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.6

-- Started on 2026-11-30 01:37:43 CST

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 4426 (class 0 OID 16596)
-- Dependencies: 234
-- Data for Name: Culture; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Culture" (culture_id, name) VALUES
	(1, 'East Asian'),
	(2, 'Southeast Asian'),
	(3, 'South Asian'),
	(4, 'Latin American'),
	(5, 'East African'),
	(6, 'Middle Eastern');


--
-- TOC entry 4415 (class 0 OID 16494)
-- Dependencies: 222
-- Data for Name: Food_Types; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Food_Types" (food_id, name, is_organic) VALUES
	(1, 'Apples', true),
	(2, 'Bananas', false),
	(3, 'Carrots', true),
	(4, 'White Rice', false),
	(5, 'Brown Rice', true),
	(6, 'Whole Wheat Bread', false),
	(7, 'Milk', false),
	(8, 'Eggs', true),
	(9, 'Black Beans', false),
	(10, 'Potatoes', true),
	(11, 'Chicken', false),
	(12, 'Tomatoes', true);


--
-- TOC entry 4429 (class 0 OID 16638)
-- Dependencies: 237
-- Data for Name: Cultural_Foods; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Cultural_Foods" (culture_id, food_id) VALUES
	(1, 4),
	(1, 5),
	(1, 8),
	(1, 11),
	(2, 4),
	(2, 3),
	(2, 8),
	(2, 11),
	(3, 4),
	(3, 9),
	(3, 10),
	(3, 12),
	(4, 4),
	(4, 9),
	(4, 12),
	(4, 11),
	(5, 4),
	(5, 9),
	(5, 10),
	(5, 12),
	(6, 5),
	(6, 9),
	(6, 11),
	(6, 12);


--
-- TOC entry 4421 (class 0 OID 16555)
-- Dependencies: 229
-- Data for Name: Neighbor; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Neighbor" (household_id, fname, lname, phone_no, immunocomp) VALUES
	(1, 'Emily', 'Johnson', '651-555-0101', false),
	(2, 'Daniel', 'Kim', '651-555-0102', false),
	(3, 'Maria', 'Garcia', '651-555-0103', true),
	(4, 'Amina', 'Hassan', '651-555-0104', false),
	(5, 'David', 'Chen', '651-555-0105', true),
	(6, 'Priya', 'Patel', '651-555-0106', false),
	(7, 'Sarah', 'Anderson', '651-555-0107', false),
	(8, 'Omar', 'Ali', '651-555-0108', true),
	(9, 'Sofia', 'Martinez', '651-555-0109', false),
	(10, 'Maya', 'Nguyen', '651-555-0110', false);


--
-- TOC entry 4424 (class 0 OID 16579)
-- Dependencies: 232
-- Data for Name: Enrollment; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Enrollment" (enroll_id, date, household_id, num_children, num_adults, num_seniors, total_num_people, zipcode) VALUES
	(1, '2026-01-15', 1, 2, 2, 0, 4, '55105'),
	(2, '2026-02-10', 2, 0, 1, 0, 1, '55104'),
	(3, '2026-03-12', 3, 3, 2, 1, 6, '55106'),
	(4, '2026-04-08', 4, 2, 1, 0, 3, '55117'),
	(5, '2026-05-20', 5, 0, 2, 2, 4, '55116'),
	(6, '2026-06-14', 6, 1, 2, 0, 3, '55105'),
	(7, '2026-07-09', 7, 0, 0, 1, 1, '55104'),
	(8, '2026-08-18', 8, 4, 2, 1, 7, '55106'),
	(9, '2025-10-20', 9, 2, 2, 0, 4, '55117'),
	(10, '2025-09-15', 10, 1, 2, 0, 3, NULL),
	(11, '2026-09-15', 10, 2, 2, 0, 4, NULL);


--
-- TOC entry 4427 (class 0 OID 16606)
-- Dependencies: 235
-- Data for Name: Neighbor_Cultures; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Neighbor_Cultures" (household_id, culture_id) VALUES
	(1, 1),
	(1, 4),
	(2, 2),
	(3, 4),
	(4, 5),
	(4, 6),
	(5, 1),
	(6, 3),
	(6, 2),
	(7, 4),
	(8, 6),
	(8, 5),
	(9, 3),
	(10, 2),
	(10, 1);


--
-- TOC entry 4422 (class 0 OID 16566)
-- Dependencies: 230
-- Data for Name: Neighbor_Sign_In; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Neighbor_Sign_In" (household_id, date, first_sign_in) VALUES
	(1, '2026-11-03', true),
	(1, '2026-11-10', false),
	(1, '2026-11-17', false),
	(1, '2026-11-24', false),
	(2, '2026-11-03', true),
	(2, '2026-11-17', false),
	(3, '2026-11-03', true),
	(3, '2026-11-10', false),
	(3, '2026-11-24', false),
	(4, '2026-11-10', true),
	(4, '2026-11-17', false),
	(5, '2026-11-03', true),
	(5, '2026-11-24', false),
	(6, '2026-11-17', true),
	(7, '2026-11-03', true),
	(7, '2026-11-10', false),
	(7, '2026-11-17', false),
	(7, '2026-11-24', false),
	(8, '2026-11-24', true),
	(10, '2026-11-10', true),
	(10, '2026-11-24', false);


--
-- TOC entry 4413 (class 0 OID 16483)
-- Dependencies: 220
-- Data for Name: Partners; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Partners" (partner_id, name) VALUES
	(1, 'Summit Community Grocery'),
	(2, 'Grand Avenue Bakery'),
	(3, 'Twin Cities Fresh Market'),
	(4, 'Highland Community Farm'),
	(5, 'River Valley Food Cooperative');


--
-- TOC entry 4428 (class 0 OID 16623)
-- Dependencies: 236
-- Data for Name: Proxy; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Proxy" (household_id, fname, lname) VALUES
	(1, 'Michael', 'Johnson'),
	(3, 'Carlos', 'Garcia'),
	(3, 'Elena', 'Garcia'),
	(5, 'Linda', 'Chen'),
	(7, 'Robert', 'Anderson'),
	(8, 'Layla', 'Ali'),
	(8, 'Hassan', 'Ali'),
	(10, 'Anna', 'Nguyen');


--
-- TOC entry 4418 (class 0 OID 16521)
-- Dependencies: 226
-- Data for Name: Rescues; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Rescues" (rescue_id, partner_id, date_time) VALUES
	(1, 1, '2026-11-03 14:00:00+00'),
	(2, 2, '2026-11-03 15:30:00+00'),
	(3, 3, '2026-11-10 14:30:00+00'),
	(4, 4, '2026-11-10 16:00:00+00'),
	(5, 1, '2026-11-17 14:00:00+00'),
	(6, 5, '2026-11-17 15:00:00+00'),
	(7, 2, '2026-11-24 15:30:00+00'),
	(8, 3, '2026-11-24 16:00:00+00');


--
-- TOC entry 4419 (class 0 OID 16534)
-- Dependencies: 227
-- Data for Name: Rescue_item; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Rescue_item" (rescue_id, food_id, quantity) VALUES
	(1, 1, 25.5),
	(5, 1, 15),
	(1, 2, 20),
	(1, 8, 18),
	(2, 6, 35),
	(3, 4, 50),
	(4, 3, 30.5),
	(4, 10, 45),
	(4, 12, 22.5),
	(5, 7, 24),
	(6, 5, 40),
	(6, 9, 32),
	(8, 11, 28),
	(7, 6, 25);


--
-- TOC entry 4431 (class 0 OID 16656)
-- Dependencies: 239
-- Data for Name: Volunteers; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Volunteers" (v_id, fname, lname, phone_num, email) VALUES
	(1, 'James', 'Wilson', '651-555-0121', 'james.wilson@example.com'),
	(2, 'Olivia', 'Brown', '651-555-0122', 'olivia.brown@example.com'),
	(3, 'Ethan', 'Miller', '651-555-0123', 'ethan.miller@example.com'),
	(4, 'Isabella', 'Davis', '651-555-0124', 'isabella.davis@example.com'),
	(5, 'Noah', 'Thompson', '651-555-0125', 'noah.thompson@example.com'),
	(6, 'Ava', 'Robinson', '651-555-0126', 'ava.robinson@example.com');


--
-- TOC entry 4432 (class 0 OID 16666)
-- Dependencies: 240
-- Data for Name: Volunteer_Visits; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Volunteer_Visits" (v_id, date, hours) VALUES
	(1, '2026-11-03', 3),
	(1, '2026-11-10', 4),
	(1, '2026-11-17', 3.5),
	(1, '2026-11-24', 4),
	(2, '2026-11-03', 2.5),
	(2, '2026-11-17', 3),
	(3, '2026-11-10', 2),
	(3, '2026-11-24', 2.5),
	(4, '2026-11-03', 4),
	(4, '2026-11-10', 3.5),
	(4, '2026-11-17', 4),
	(4, '2026-11-24', 5),
	(5, '2026-11-24', 1.5);


--
-- TOC entry 4438 (class 0 OID 0)
-- Dependencies: 233
-- Name: Culture_culture_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Culture_culture_id_seq"', 6, true);


--
-- TOC entry 4439 (class 0 OID 0)
-- Dependencies: 231
-- Name: Enrollment_enroll_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Enrollment_enroll_id_seq"', 11, true);


--
-- TOC entry 4440 (class 0 OID 0)
-- Dependencies: 221
-- Name: Food_Types_food_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Food_Types_food_id_seq"', 12, true);


--
-- TOC entry 4441 (class 0 OID 0)
-- Dependencies: 223
-- Name: Inventory_inv_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Inventory_inv_id_seq"', 14, true);


--
-- TOC entry 4442 (class 0 OID 0)
-- Dependencies: 228
-- Name: Neighbor_household_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Neighbor_household_id_seq"', 11, true);


--
-- TOC entry 4443 (class 0 OID 0)
-- Dependencies: 219
-- Name: Partners_partner_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Partners_partner_id_seq"', 5, true);


--
-- TOC entry 4444 (class 0 OID 0)
-- Dependencies: 225
-- Name: Rescues_rescue_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Rescues_rescue_id_seq"', 9, true);


--
-- TOC entry 4445 (class 0 OID 0)
-- Dependencies: 238
-- Name: Volunteers_v_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."Volunteers_v_id_seq"', 6, true);


-- Completed on 2026-11-30 01:37:48 CST

--
-- PostgreSQL database dump complete
--

\unrestrict f9aewJMIR6hk7oCuHHoOJ0b4MbOPKIc86ScYHYhBEygcV14PlJdi1YUzBpWGhsv

