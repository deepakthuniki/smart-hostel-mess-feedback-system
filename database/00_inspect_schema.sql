-- ============================================================================
-- Smart Hostel Mess Feedback & Food Quality Analytics System
-- File: 00_inspect_schema.sql
-- Purpose: READ-ONLY inspection script. Run BEFORE applying 01_schema.sql
--          to verify whether any tables, constraints, or sequences exist.
--          This script NEVER creates, alters, or drops any database object.
-- Target: Oracle Database 21c (XEPDB1)
-- ============================================================================

-- 1. Check current connected user and container/PDB
SELECT
    USER AS CURRENT_SCHEMA,
    SYS_CONTEXT('USERENV', 'CON_NAME') AS CONTAINER_NAME,
    SYS_CONTEXT('USERENV', 'DB_NAME') AS DATABASE_NAME
FROM DUAL;

-- 2. Check existing tables matching project table names
SELECT TABLE_NAME, NUM_ROWS, LAST_ANALYZED
FROM USER_TABLES
WHERE TABLE_NAME IN ('USERS', 'MEALS', 'MENU', 'FEEDBACK', 'COMPLAINTS', 'COMPLAINT_UPDATES')
ORDER BY TABLE_NAME;

-- 3. Inspect columns if any project tables already exist
SELECT TABLE_NAME, COLUMN_ID, COLUMN_NAME, DATA_TYPE, DATA_LENGTH, DATA_PRECISION, NULLABLE, DATA_DEFAULT
FROM USER_TAB_COLUMNS
WHERE TABLE_NAME IN ('USERS', 'MEALS', 'MENU', 'FEEDBACK', 'COMPLAINTS', 'COMPLAINT_UPDATES')
ORDER BY TABLE_NAME, COLUMN_ID;

-- 4. Inspect constraints (PK, FK, UK, CHECK)
SELECT TABLE_NAME, CONSTRAINT_NAME, CONSTRAINT_TYPE, STATUS, SEARCH_CONDITION
FROM USER_CONSTRAINTS
WHERE TABLE_NAME IN ('USERS', 'MEALS', 'MENU', 'FEEDBACK', 'COMPLAINTS', 'COMPLAINT_UPDATES')
ORDER BY TABLE_NAME, CONSTRAINT_TYPE, CONSTRAINT_NAME;

-- 5. Inspect sequences / identity sequences
SELECT SEQUENCE_NAME, LAST_NUMBER, CACHE_SIZE
FROM USER_SEQUENCES
ORDER BY SEQUENCE_NAME;
