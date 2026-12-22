-- ============================================================================
-- Smart Hostel Mess Feedback & Food Quality Analytics System
-- File: 02_seed_data.sql
-- Purpose: Populate sample data for local development, demos, and interviews.
--
-- DEMO LOGIN CREDENTIALS (stored strictly as BCrypt strength-10 hashes below):
--   Admin   : admin@hostelmess.com       / Admin@123
--   Student : aarav.sharma@hostel.edu    / Student@123
--   Student : priya.nair@hostel.edu      / Student@123
--   Student : rohan.verma@hostel.edu     / Student@123
--   Student : sneha.reddy@hostel.edu     / Student@123
--   Student : vikram.patel@hostel.edu    / Student@123
--
-- Note: Dates use TRUNC(SYSDATE) and SYSTIMESTAMP offsets so "Today's Menu"
--       and "Weekly Feedback Trends" are always populated relative to today.
--       Run this script ONCE on an empty schema.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. USERS (1 Admin + 5 Students)
-- ----------------------------------------------------------------------------
INSERT INTO USERS (FULL_NAME, EMAIL, PASSWORD_HASH, ROLE, IS_ACTIVE, CREATED_AT)
VALUES ('Rajesh Kumar', 'admin@hostelmess.com',
        '$2a$10$5Yv2Q/xNU7Ow.Sqq8bKckOG9YVxNf07qASkFq179FPlcOyz/h5fPO', 'ADMIN', 1, SYSTIMESTAMP - 30);

INSERT INTO USERS (FULL_NAME, EMAIL, PASSWORD_HASH, ROLE, IS_ACTIVE, CREATED_AT)
VALUES ('Aarav Sharma', 'aarav.sharma@hostel.edu',
        '$2a$10$XIIIXm2qPmF1jB6bWL0fnO6oeCu49q27j3qGb4gDMbqWVZefMVfPy', 'STUDENT', 1, SYSTIMESTAMP - 25);

INSERT INTO USERS (FULL_NAME, EMAIL, PASSWORD_HASH, ROLE, IS_ACTIVE, CREATED_AT)
VALUES ('Priya Nair', 'priya.nair@hostel.edu',
        '$2a$10$8JOQw5VQoZnJrtdqXF2Pd.46ac7yxcTZYGGsAth7TKlp1Igsv9KUK', 'STUDENT', 1, SYSTIMESTAMP - 24);

INSERT INTO USERS (FULL_NAME, EMAIL, PASSWORD_HASH, ROLE, IS_ACTIVE, CREATED_AT)
VALUES ('Rohan Verma', 'rohan.verma@hostel.edu',
        '$2a$10$Dc/A8fqnf5HztrdARew.ce5r0DpSqPlZYiCgNB1CGlaS8vrOa1iai', 'STUDENT', 1, SYSTIMESTAMP - 20);

INSERT INTO USERS (FULL_NAME, EMAIL, PASSWORD_HASH, ROLE, IS_ACTIVE, CREATED_AT)
VALUES ('Sneha Reddy', 'sneha.reddy@hostel.edu',
        '$2a$10$upG9bW1XTp9N3pUXcMiFF.8TPAguKipeSujYH6L19PcIELQKL5JpO', 'STUDENT', 1, SYSTIMESTAMP - 18);

INSERT INTO USERS (FULL_NAME, EMAIL, PASSWORD_HASH, ROLE, IS_ACTIVE, CREATED_AT)
VALUES ('Vikram Patel', 'vikram.patel@hostel.edu',
        '$2a$10$37aQog.3hOWYaFqKlaPrbe7QeEsJVFCGd.oX.kzpdJFx1/iPLNSz6', 'STUDENT', 1, SYSTIMESTAMP - 14);

-- ----------------------------------------------------------------------------
-- 2. MEALS (12 Dishes)
-- ----------------------------------------------------------------------------
INSERT INTO MEALS (MEAL_NAME, DESCRIPTION)
VALUES ('Masala Dosa & Sambar', 'Crispy fermented rice crepe served with hot sambar and coconut chutney');

INSERT INTO MEALS (MEAL_NAME, DESCRIPTION)
VALUES ('Idli Vada Combo', 'Steamed rice cakes with crispy medu vada, peanut chutney, and sambar');

INSERT INTO MEALS (MEAL_NAME, DESCRIPTION)
VALUES ('Aloo Paratha & Curd', 'Whole wheat flatbread stuffed with spiced potato served with fresh curd and pickle');

INSERT INTO MEALS (MEAL_NAME, DESCRIPTION)
VALUES ('Poha & Sprouts Bowl', 'Flattened rice tossed with peanuts, curry leaves, lemon, and boiled sprouts');

INSERT INTO MEALS (MEAL_NAME, DESCRIPTION)
VALUES ('Paneer Butter Masala', 'Cottage cheese cubes simmered in rich tomato gravy with butter roti and jeera rice');

INSERT INTO MEALS (MEAL_NAME, DESCRIPTION)
VALUES ('Rajma Chawal Thali', 'Slow-cooked kidney bean curry with steamed basmati rice, salad, and papad');

INSERT INTO MEALS (MEAL_NAME, DESCRIPTION)
VALUES ('South Indian Veg Thali', 'Steamed rice, sambar, rasam, seasonal poriyal, curd, and crisp appalam');

INSERT INTO MEALS (MEAL_NAME, DESCRIPTION)
VALUES ('Chole Bhature', 'Spiced chickpea curry paired with fluffy fried flatbread and pickled onions');

INSERT INTO MEALS (MEAL_NAME, DESCRIPTION)
VALUES ('Veg Fried Rice & Manchurian', 'Wok-tossed vegetable fried rice with crispy veg manchurian balls in savory sauce');

INSERT INTO MEALS (MEAL_NAME, DESCRIPTION)
VALUES ('Dal Tadka & Chapati', 'Tempered yellow lentils served with soft whole wheat chapatis and mix veg sabzi');

INSERT INTO MEALS (MEAL_NAME, DESCRIPTION)
VALUES ('Egg Curry & Steamed Rice', 'Boiled eggs simmered in onion-tomato masala served with steamed rice and salad');

INSERT INTO MEALS (MEAL_NAME, DESCRIPTION)
VALUES ('Vegetable Khichdi & Kadhi', 'Light comfort rice-lentil khichdi served with tangy gram-flour kadhi and ghee');

-- ----------------------------------------------------------------------------
-- 3. MENU (Past 6 days + Today + Upcoming 2 days = 27 menu entries)
-- ----------------------------------------------------------------------------
-- Day -6
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Poha & Sprouts Bowl'), TRUNC(SYSDATE) - 6, 'BREAKFAST');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'South Indian Veg Thali'), TRUNC(SYSDATE) - 6, 'LUNCH');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Vegetable Khichdi & Kadhi'), TRUNC(SYSDATE) - 6, 'DINNER');

-- Day -5
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Aloo Paratha & Curd'), TRUNC(SYSDATE) - 5, 'BREAKFAST');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Chole Bhature'), TRUNC(SYSDATE) - 5, 'LUNCH');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Dal Tadka & Chapati'), TRUNC(SYSDATE) - 5, 'DINNER');

-- Day -4
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Idli Vada Combo'), TRUNC(SYSDATE) - 4, 'BREAKFAST');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Rajma Chawal Thali'), TRUNC(SYSDATE) - 4, 'LUNCH');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Veg Fried Rice & Manchurian'), TRUNC(SYSDATE) - 4, 'DINNER');

-- Day -3
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Masala Dosa & Sambar'), TRUNC(SYSDATE) - 3, 'BREAKFAST');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Paneer Butter Masala'), TRUNC(SYSDATE) - 3, 'LUNCH');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Egg Curry & Steamed Rice'), TRUNC(SYSDATE) - 3, 'DINNER');

-- Day -2
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Poha & Sprouts Bowl'), TRUNC(SYSDATE) - 2, 'BREAKFAST');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Chole Bhature'), TRUNC(SYSDATE) - 2, 'LUNCH');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Vegetable Khichdi & Kadhi'), TRUNC(SYSDATE) - 2, 'DINNER');

-- Day -1 (Yesterday)
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Aloo Paratha & Curd'), TRUNC(SYSDATE) - 1, 'BREAKFAST');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'South Indian Veg Thali'), TRUNC(SYSDATE) - 1, 'LUNCH');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Veg Fried Rice & Manchurian'), TRUNC(SYSDATE) - 1, 'DINNER');

-- Today
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Masala Dosa & Sambar'), TRUNC(SYSDATE), 'BREAKFAST');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Paneer Butter Masala'), TRUNC(SYSDATE), 'LUNCH');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Dal Tadka & Chapati'), TRUNC(SYSDATE), 'DINNER');

-- Tomorrow (+1)
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Idli Vada Combo'), TRUNC(SYSDATE) + 1, 'BREAKFAST');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Rajma Chawal Thali'), TRUNC(SYSDATE) + 1, 'LUNCH');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Egg Curry & Steamed Rice'), TRUNC(SYSDATE) + 1, 'DINNER');

-- Day +2
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Aloo Paratha & Curd'), TRUNC(SYSDATE) + 2, 'BREAKFAST');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'South Indian Veg Thali'), TRUNC(SYSDATE) + 2, 'LUNCH');
INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES ((SELECT MEAL_ID FROM MEALS WHERE MEAL_NAME = 'Vegetable Khichdi & Kadhi'), TRUNC(SYSDATE) + 2, 'DINNER');

-- ----------------------------------------------------------------------------
-- 4. FEEDBACK (24 ratings across the past 7 days including low-rated dishes)
-- ----------------------------------------------------------------------------
-- Day -6
INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'aarav.sharma@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 6 AND MEAL_TYPE = 'BREAKFAST'),
        4, 'Fresh poha and crunchy peanuts, very light morning meal.', SYSTIMESTAMP - 6);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'priya.nair@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 6 AND MEAL_TYPE = 'LUNCH'),
        3, 'Sambar was good, rice could be softer.', SYSTIMESTAMP - 6);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'rohan.verma@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 6 AND MEAL_TYPE = 'DINNER'),
        2, 'Khichdi was too watery and lacked salt.', SYSTIMESTAMP - 6);

-- Day -5
INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'sneha.reddy@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 5 AND MEAL_TYPE = 'BREAKFAST'),
        5, 'Hot aloo parathas with fresh curd tasted homely!', SYSTIMESTAMP - 5);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'vikram.patel@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 5 AND MEAL_TYPE = 'LUNCH'),
        2, 'Bhature was very oily and heavy today.', SYSTIMESTAMP - 5);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'aarav.sharma@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 5 AND MEAL_TYPE = 'LUNCH'),
        2, 'Too much oil in chole and bhature.', SYSTIMESTAMP - 5);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'priya.nair@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 5 AND MEAL_TYPE = 'DINNER'),
        4, 'Well-cooked dal tadka and soft chapatis.', SYSTIMESTAMP - 5);

-- Day -4
INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'rohan.verma@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 4 AND MEAL_TYPE = 'BREAKFAST'),
        4, 'Idli was fluffy and chutney was fresh.', SYSTIMESTAMP - 4);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'sneha.reddy@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 4 AND MEAL_TYPE = 'LUNCH'),
        5, 'Best rajma chawal of the month!', SYSTIMESTAMP - 4);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'vikram.patel@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 4 AND MEAL_TYPE = 'DINNER'),
        3, 'Fried rice was lukewarm when served at 8:30 PM.', SYSTIMESTAMP - 4);

-- Day -3
INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'aarav.sharma@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 3 AND MEAL_TYPE = 'BREAKFAST'),
        5, 'Crispy masala dosa and flavorful sambar.', SYSTIMESTAMP - 3);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'priya.nair@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 3 AND MEAL_TYPE = 'LUNCH'),
        5, 'Paneer was soft and gravy balanced well.', SYSTIMESTAMP - 3);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'rohan.verma@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 3 AND MEAL_TYPE = 'DINNER'),
        4, 'Tasty egg curry, rice portion was slightly small.', SYSTIMESTAMP - 3);

-- Day -2
INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'sneha.reddy@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 2 AND MEAL_TYPE = 'BREAKFAST'),
        4, 'Healthy sprouts bowl, would love extra lemon.', SYSTIMESTAMP - 2);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'vikram.patel@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 2 AND MEAL_TYPE = 'LUNCH'),
        1, 'Bhature was served cold and drenched in oil.', SYSTIMESTAMP - 2);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'aarav.sharma@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 2 AND MEAL_TYPE = 'DINNER'),
        2, 'Kadhi tasted sour and khichdi was undercooked.', SYSTIMESTAMP - 2);

-- Day -1 (Yesterday)
INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'priya.nair@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 1 AND MEAL_TYPE = 'BREAKFAST'),
        5, 'Warm parathas right off the tawa, excellent!', SYSTIMESTAMP - 1);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'rohan.verma@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 1 AND MEAL_TYPE = 'LUNCH'),
        4, 'Balanced South Indian thali, clean plates today.', SYSTIMESTAMP - 1);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'sneha.reddy@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 1 AND MEAL_TYPE = 'DINNER'),
        3, 'Manchurian sauce was a bit too salty.', SYSTIMESTAMP - 1);

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'vikram.patel@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) - 1 AND MEAL_TYPE = 'DINNER'),
        4, 'Improved temperature compared to last time.', SYSTIMESTAMP - 1);

-- Today
INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'aarav.sharma@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) AND MEAL_TYPE = 'BREAKFAST'),
        5, 'Great crispy dosa and quick counter service.', SYSTIMESTAMP - NUMTODSINTERVAL(3, 'HOUR'));

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'priya.nair@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) AND MEAL_TYPE = 'BREAKFAST'),
        4, 'Coconut chutney was fresh, coffee could be hotter.', SYSTIMESTAMP - NUMTODSINTERVAL(2, 'HOUR'));

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'sneha.reddy@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) AND MEAL_TYPE = 'LUNCH'),
        5, 'Paneer butter masala was delicious and well-spiced.', SYSTIMESTAMP - NUMTODSINTERVAL(45, 'MINUTE'));

INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS, FEEDBACK_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'vikram.patel@hostel.edu'),
        (SELECT MENU_ID FROM MENU WHERE MENU_DATE = TRUNC(SYSDATE) AND MEAL_TYPE = 'LUNCH'),
        4, 'Very tasty lunch, good portion size.', SYSTIMESTAMP - NUMTODSINTERVAL(30, 'MINUTE'));

-- ----------------------------------------------------------------------------
-- 5. COMPLAINTS (10 realistic complaints across recurring categories)
-- ----------------------------------------------------------------------------
INSERT INTO COMPLAINTS (USER_ID, TITLE, DESCRIPTION, STATUS, COMPLAINT_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'rohan.verma@hostel.edu'),
        'Cold dinner served after 8:30 PM',
        'Veg fried rice and manchurian were served cold at the dinner counter. Food warmers were turned off early.',
        'RESOLVED', SYSTIMESTAMP - 6);

INSERT INTO COMPLAINTS (USER_ID, TITLE, DESCRIPTION, STATUS, COMPLAINT_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'vikram.patel@hostel.edu'),
        'Excessive oil in Chole Bhature',
        'Lunch bhature had heavy dripping oil which caused discomfort for several hostel students.',
        'IN_PROGRESS', SYSTIMESTAMP - 5);

INSERT INTO COMPLAINTS (USER_ID, TITLE, DESCRIPTION, STATUS, COMPLAINT_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'aarav.sharma@hostel.edu'),
        'Oily curry during lunch service',
        'Chole gravy had a thick layer of oil floating on top. Please reduce oil usage in deep-fried menu items.',
        'OPEN', SYSTIMESTAMP - 2);

INSERT INTO COMPLAINTS (USER_ID, TITLE, DESCRIPTION, STATUS, COMPLAINT_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'priya.nair@hostel.edu'),
        'Hygiene issue near dining tables',
        'Dining tables in Block B were not wiped properly between lunch batches and wet plates were stacked together.',
        'RESOLVED', SYSTIMESTAMP - 5);

INSERT INTO COMPLAINTS (USER_ID, TITLE, DESCRIPTION, STATUS, COMPLAINT_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'sneha.reddy@hostel.edu'),
        'Unclean water glasses in mess hall',
        'Several steel tumblers near the water cooler looked stained and lacked proper dishwashing hygiene.',
        'IN_PROGRESS', SYSTIMESTAMP - 3);

INSERT INTO COMPLAINTS (USER_ID, TITLE, DESCRIPTION, STATUS, COMPLAINT_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'aarav.sharma@hostel.edu'),
        'Undercooked rice in dinner khichdi',
        'The rice grains in vegetable khichdi were hard and undercooked, making dinner difficult to eat.',
        'OPEN', SYSTIMESTAMP - 2);

INSERT INTO COMPLAINTS (USER_ID, TITLE, DESCRIPTION, STATUS, COMPLAINT_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'rohan.verma@hostel.edu'),
        'Cold breakfast idli batch',
        'Idlis served around 9:00 AM had gone completely cold and stiff before breakfast hours ended.',
        'OPEN', SYSTIMESTAMP - 1);

INSERT INTO COMPLAINTS (USER_ID, TITLE, DESCRIPTION, STATUS, COMPLAINT_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'vikram.patel@hostel.edu'),
        'Small rice portion at dinner',
        'Egg curry dinner counter ran short of rice and limited refills for students arriving after 8:45 PM.',
        'RESOLVED', SYSTIMESTAMP - 3);

INSERT INTO COMPLAINTS (USER_ID, TITLE, DESCRIPTION, STATUS, COMPLAINT_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'priya.nair@hostel.edu'),
        'Drinking water cooler lukewarm',
        'The main mess hall drinking water dispenser was dispensing lukewarm water during afternoon lunch.',
        'IN_PROGRESS', SYSTIMESTAMP - 1);

INSERT INTO COMPLAINTS (USER_ID, TITLE, DESCRIPTION, STATUS, COMPLAINT_DATE)
VALUES ((SELECT USER_ID FROM USERS WHERE EMAIL = 'sneha.reddy@hostel.edu'),
        'Late breakfast counter opening',
        'Breakfast service started 20 minutes late causing delays for students attending 8:30 AM lab sessions.',
        'RESOLVED', SYSTIMESTAMP - 4);

-- ----------------------------------------------------------------------------
-- 6. COMPLAINT_UPDATES (Audit history for IN_PROGRESS and RESOLVED complaints)
-- ----------------------------------------------------------------------------
INSERT INTO COMPLAINT_UPDATES (COMPLAINT_ID, ADMIN_ID, STATUS, MESSAGE, UPDATED_AT)
VALUES ((SELECT COMPLAINT_ID FROM COMPLAINTS WHERE TITLE = 'Cold dinner served after 8:30 PM'),
        (SELECT USER_ID FROM USERS WHERE EMAIL = 'admin@hostelmess.com'),
        'IN_PROGRESS', 'Inspected bain-marie warmers with the kitchen supervisor and scheduled repair.', SYSTIMESTAMP - 5);

INSERT INTO COMPLAINT_UPDATES (COMPLAINT_ID, ADMIN_ID, STATUS, MESSAGE, UPDATED_AT)
VALUES ((SELECT COMPLAINT_ID FROM COMPLAINTS WHERE TITLE = 'Cold dinner served after 8:30 PM'),
        (SELECT USER_ID FROM USERS WHERE EMAIL = 'admin@hostelmess.com'),
        'RESOLVED', 'Food warmers now remain active until 9:30 PM every evening.', SYSTIMESTAMP - 4);

INSERT INTO COMPLAINT_UPDATES (COMPLAINT_ID, ADMIN_ID, STATUS, MESSAGE, UPDATED_AT)
VALUES ((SELECT COMPLAINT_ID FROM COMPLAINTS WHERE TITLE = 'Excessive oil in Chole Bhature'),
        (SELECT USER_ID FROM USERS WHERE EMAIL = 'admin@hostelmess.com'),
        'IN_PROGRESS', 'Directed the chef to drain bhature on absorbent trays and cut oil by 30%.', SYSTIMESTAMP - 4);

INSERT INTO COMPLAINT_UPDATES (COMPLAINT_ID, ADMIN_ID, STATUS, MESSAGE, UPDATED_AT)
VALUES ((SELECT COMPLAINT_ID FROM COMPLAINTS WHERE TITLE = 'Hygiene issue near dining tables'),
        (SELECT USER_ID FROM USERS WHERE EMAIL = 'admin@hostelmess.com'),
        'IN_PROGRESS', 'Added dedicated cleaning checklist between every lunch batch.', SYSTIMESTAMP - 4);

INSERT INTO COMPLAINT_UPDATES (COMPLAINT_ID, ADMIN_ID, STATUS, MESSAGE, UPDATED_AT)
VALUES ((SELECT COMPLAINT_ID FROM COMPLAINTS WHERE TITLE = 'Hygiene issue near dining tables'),
        (SELECT USER_ID FROM USERS WHERE EMAIL = 'admin@hostelmess.com'),
        'RESOLVED', 'Block B tables sanitized and plate drying racks added.', SYSTIMESTAMP - 3);

INSERT INTO COMPLAINT_UPDATES (COMPLAINT_ID, ADMIN_ID, STATUS, MESSAGE, UPDATED_AT)
VALUES ((SELECT COMPLAINT_ID FROM COMPLAINTS WHERE TITLE = 'Unclean water glasses in mess hall'),
        (SELECT USER_ID FROM USERS WHERE EMAIL = 'admin@hostelmess.com'),
        'IN_PROGRESS', 'Replaced stained tumblers and instructed staff to perform hot-water sterilization.', SYSTIMESTAMP - 2);

INSERT INTO COMPLAINT_UPDATES (COMPLAINT_ID, ADMIN_ID, STATUS, MESSAGE, UPDATED_AT)
VALUES ((SELECT COMPLAINT_ID FROM COMPLAINTS WHERE TITLE = 'Small rice portion at dinner'),
        (SELECT USER_ID FROM USERS WHERE EMAIL = 'admin@hostelmess.com'),
        'RESOLVED', 'Increased dinner rice batch quantity by 15% based on peak headcount.', SYSTIMESTAMP - 2);

INSERT INTO COMPLAINT_UPDATES (COMPLAINT_ID, ADMIN_ID, STATUS, MESSAGE, UPDATED_AT)
VALUES ((SELECT COMPLAINT_ID FROM COMPLAINTS WHERE TITLE = 'Drinking water cooler lukewarm'),
        (SELECT USER_ID FROM USERS WHERE EMAIL = 'admin@hostelmess.com'),
        'IN_PROGRESS', 'Service technician assigned to inspect compressor and replace filter cartridge.', SYSTIMESTAMP - NUMTODSINTERVAL(12, 'HOUR'));

INSERT INTO COMPLAINT_UPDATES (COMPLAINT_ID, ADMIN_ID, STATUS, MESSAGE, UPDATED_AT)
VALUES ((SELECT COMPLAINT_ID FROM COMPLAINTS WHERE TITLE = 'Late breakfast counter opening'),
        (SELECT USER_ID FROM USERS WHERE EMAIL = 'admin@hostelmess.com'),
        'RESOLVED', 'Morning prep shift moved earlier by 30 minutes to ensure sharp 7:30 AM opening.', SYSTIMESTAMP - 3);

COMMIT;
