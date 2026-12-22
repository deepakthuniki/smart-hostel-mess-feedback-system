# Oracle Database 21c Setup Guide

This folder contains Oracle 21c–compatible SQL scripts for the **Smart Hostel Mess Feedback & Food Quality Analytics System**.

## Scripts
1. `00_inspect_schema.sql` — Read-only inspection script to check existing tables, columns, constraints, and sequences.
2. `01_schema.sql` — Non-destructive DDL script creating the 6 tables (`USERS`, `MEALS`, `MENU`, `FEEDBACK`, `COMPLAINTS`, `COMPLAINT_UPDATES`), constraints, and indexes.
3. `02_seed_data.sql` — Sample data using genuine BCrypt password hashes and relative `TRUNC(SYSDATE)` dates so menus, feedback trends, and analytics are immediately populated.

## Step 1: Start Docker Container (`oracle21c`)
```bash
# If the container already exists:
docker start oracle21c

# If creating a fresh Oracle 21c XE container:
docker run -d \
  --name oracle21c \
  -p 1521:1521 \
  -e ORACLE_PASSWORD=YourStrongOraclePassword \
  -e APP_USER=hostel_mess \
  -e APP_USER_PASSWORD=YourStrongAppPassword \
  gvenzl/oracle-xe:21

# Wait until status shows healthy / "DATABASE IS READY TO USE!"
docker logs -f oracle21c
```

## Step 2: Inspect Existing Schema First (Safe / Read-Only)
```bash
docker exec -i oracle21c sqlplus hostel_mess/YourStrongAppPassword@//localhost:1521/XEPDB1 < database/00_inspect_schema.sql
```

## Step 3: Create Schema & Seed Sample Data
Only run `01_schema.sql` after verifying the tables do not already exist:
```bash
docker exec -i oracle21c sqlplus hostel_mess/YourStrongAppPassword@//localhost:1521/XEPDB1 < database/01_schema.sql
docker exec -i oracle21c sqlplus hostel_mess/YourStrongAppPassword@//localhost:1521/XEPDB1 < database/02_seed_data.sql
```

## Demo Login Accounts (after running `02_seed_data.sql`)
| Role | Email | Password |
| :--- | :--- | :--- |
| ADMIN | `admin@hostelmess.com` | `Admin@123` |
| STUDENT | `aarav.sharma@hostel.edu` | `Student@123` |
| STUDENT | `priya.nair@hostel.edu` | `Student@123` |
| STUDENT | `rohan.verma@hostel.edu` | `Student@123` |
| STUDENT | `sneha.reddy@hostel.edu` | `Student@123` |
| STUDENT | `vikram.patel@hostel.edu` | `Student@123` |
