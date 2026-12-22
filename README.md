# Smart Hostel Mess Feedback & Food Quality Analytics System

A complete, full-stack web application built with **Java 21, Spring Boot, Spring Security (JWT + BCrypt), Spring JDBC (`JdbcTemplate`), Oracle Database 21c, React.js, Vite, Axios, and Chart.js**.

Hostel students can view daily and upcoming food menus, rate meals, raise quality/hygiene complaints, and track complaint status timelines. Hostel mess administrators can manage menus, search students, review feedback, resolve complaints with audited responses, and monitor food quality trends through a live analytics dashboard.

---

## Problem Statement
In most college hostels, mess feedback and complaints are collected informally through paper registers or chat groups. This leads to lost complaints, slow follow-ups, zero accountability, and no structured way for committees to identify recurring quality issues or consistently low-rated dishes.

## Project Objectives
- Digitize daily hostel mess menu publishing and student meal feedback.
- Provide transparent complaint tracking (`OPEN` → `IN_PROGRESS` → `RESOLVED`) with timestamped admin responses.
- Enforce strong backend security using JWT authentication, BCrypt hashing, role-based access control (RBAC), and ownership verification.
- Aggregate real database records into actionable food quality analytics dashboards.
- Demonstrate clean layered Java architecture using **Spring JDBC (`JdbcTemplate`)** and **Oracle Database 21c** without Hibernate or JPA.

---

## Key Features

### Student Features
- **Registration & Login**: Email validation, case-insensitive duplicate email prevention, BCrypt password hashing, and JWT login.
- **Student Dashboard**: Today's food menu, total/open/resolved complaint counters, ratings submitted, and quick shortcuts.
- **Daily & Upcoming Food Menu**: Clean grouped meal cards for Breakfast, Lunch, and Dinner with live average ratings.
- **Submit Food Feedback**: Select any scheduled menu item, rate 1–5 stars, add optional comments, and view personal feedback history.
- **Submit & Track Complaints**: Automatically captures the logged-in student ID (never trusts frontend `userId`), defaults status to `OPEN`, and displays a chronological history timeline of admin responses.
- **Profile**: Account details and participation counters.

### Admin Features
- **Admin Dashboard**: Real-time summary KPIs (students, feedback, complaints by status, average food rating) and low-rated meal alerts (< 3.0 ★).
- **Student Management**: Search registered students and inspect each student's complaint records.
- **Menu Management**: Add (existing dish or new dish), edit, filter, and delete scheduled menu items (protected with HTTP `409 Conflict` if feedback references the menu item).
- **Feedback Review**: Search and filter student ratings by date, meal type, and rating threshold to surface low-rated meals.
- **Complaint Management**: Filter by status, search complaints, review full details, and post status updates (`ADMIN_ID` recorded from authenticated JWT).
- **Food Quality Analytics**: Interactive Chart.js visualizations powered strictly by live SQL queries.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java 21, Spring Boot 4.1.2, Spring Web MVC, Spring Security 7, Spring JDBC (`JdbcTemplate`), Bean Validation, JJWT `0.12.6`, Maven |
| **Database** | Oracle Database 21c XE (`gvenzl/oracle-xe:21`), Oracle JDBC Driver (`ojdbc11`), Identity columns, Check/Unique/FK constraints |
| **Frontend** | React 18, JavaScript, Vite 6, React Router 7, Axios, Chart.js + `react-chartjs-2`, Lucide Icons, Custom SaaS CSS |
| **Testing & Tools** | JUnit 5, Spring MockMvc, H2 (`MODE=Oracle`, test scope only), Postman v2.1 Collection, Docker, Git |

> **Architecture constraint:** Strictly uses Spring JDBC (`JdbcTemplate`) with explicit Oracle SQL queries — no Hibernate and no Spring Data JPA.

---

## System Architecture Diagram

```mermaid
flowchart LR
    UI["React + Vite Frontend (Port 5173)<br/>Axios + JWT Interceptor + Chart.js"]
    SEC["Spring Security Filter Chain<br/>JwtAuthenticationFilter + RBAC"]
    CTRL["Controller Layer<br/>REST APIs + @Valid"]
    SVC["Service Layer<br/>Business Logic + Transactions"]
    REPO["Repository Layer<br/>JdbcTemplate + Parameterized SQL"]
    DB[("Oracle Database 21c XE<br/>localhost:1521/XEPDB1")]

    UI -->|"HTTP/JSON + Bearer JWT"| SEC
    SEC --> CTRL
    CTRL --> SVC
    SVC --> REPO
    REPO -->|"ojdbc11"| DB
```

## Database ER Diagram

```mermaid
erDiagram
    USERS ||--o{ FEEDBACK : "submits"
    USERS ||--o{ COMPLAINTS : "raises"
    USERS ||--o{ COMPLAINT_UPDATES : "posts (as ADMIN)"
    MEALS ||--o{ MENU : "scheduled in"
    MENU ||--o{ FEEDBACK : "receives"
    COMPLAINTS ||--o{ COMPLAINT_UPDATES : "tracks history"

    USERS {
        NUMBER USER_ID PK
        VARCHAR2 FULL_NAME
        VARCHAR2 EMAIL UK
        VARCHAR2 PASSWORD_HASH
        VARCHAR2 ROLE
        NUMBER IS_ACTIVE
        TIMESTAMP CREATED_AT
    }
    MEALS {
        NUMBER MEAL_ID PK
        VARCHAR2 MEAL_NAME UK
        VARCHAR2 DESCRIPTION
    }
    MENU {
        NUMBER MENU_ID PK
        NUMBER MEAL_ID FK
        DATE MENU_DATE
        VARCHAR2 MEAL_TYPE
    }
    FEEDBACK {
        NUMBER FEEDBACK_ID PK
        NUMBER USER_ID FK
        NUMBER MENU_ID FK
        NUMBER RATING
        VARCHAR2 COMMENTS
        TIMESTAMP FEEDBACK_DATE
    }
    COMPLAINTS {
        NUMBER COMPLAINT_ID PK
        NUMBER USER_ID FK
        VARCHAR2 TITLE
        VARCHAR2 DESCRIPTION
        VARCHAR2 STATUS
        TIMESTAMP COMPLAINT_DATE
    }
    COMPLAINT_UPDATES {
        NUMBER UPDATE_ID PK
        NUMBER COMPLAINT_ID FK
        NUMBER ADMIN_ID FK
        VARCHAR2 STATUS
        VARCHAR2 MESSAGE
        TIMESTAMP UPDATED_AT
    }
```

### Database Relationships
- `MEALS (1) → MENU (N)`: A food dish can be scheduled on multiple dates and meal slots; `(MENU_DATE, MEAL_TYPE, MEAL_ID)` is unique.
- `USERS (1) → FEEDBACK (N)` and `MENU (1) → FEEDBACK (N)`: Links every rating (1–5) to both the authenticated student and scheduled menu entry.
- `USERS (1) → COMPLAINTS (N)`: Every complaint belongs to the student who submitted it.
- `COMPLAINTS (1) → COMPLAINT_UPDATES (N)` and `USERS (ADMIN) (1) → COMPLAINT_UPDATES (N)`: Immutable audit trail recording which admin updated each complaint, the new status, message, and timestamp.

---

## Project Structure

```text
HostelMess_Project/
├── .env.example
├── .gitignore
├── README.md
├── database/
│   ├── 00_inspect_schema.sql      # Read-only inspection script
│   ├── 01_schema.sql              # Oracle 21c tables, constraints, indexes
│   ├── 02_seed_data.sql           # BCrypt-hashed sample data with SYSDATE offsets
│   └── README_DATABASE.md
├── postman/
│   └── SmartHostelMess.postman_collection.json
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/hostel/
│       │   ├── SmartHostelMessApplication.java
│       │   ├── config/CorsConfig.java
│       │   ├── controller/        # 7 REST controllers
│       │   ├── exception/         # GlobalExceptionHandler + custom exceptions
│       │   ├── model/             # Request/Response DTOs + LoginUserDetails
│       │   ├── repository/        # 5 JdbcTemplate repositories
│       │   ├── security/          # JwtService, Filter, UserDetailsService, SecurityConfig
│       │   └── service/           # 7 service classes
│       ├── main/resources/application.properties
│       └── test/                  # MockMvc + H2 MODE=Oracle integration test suite
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── components/            # Navbar, Sidebar, Layout, ProtectedRoute, DashboardCard, etc.
        ├── context/AuthContext.jsx
        ├── pages/                 # Public, Student & Admin pages
        ├── services/              # Axios instance + domain API modules
        ├── styles/index.css
        ├── utils/formatters.js
        ├── App.jsx
        └── main.jsx
```

---

## REST API Reference

### Authentication (Public)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/register` | Register a new `STUDENT` account (returns `201 Created`, never returns password hash) |
| `POST` | `/api/login` | Authenticate user and return signed JWT (`200 OK`) |

### Student Endpoints (`ROLE_STUDENT`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/users/me` | Get authenticated user's profile (`STUDENT` or `ADMIN`) |
| `GET` | `/api/meals` | Master dish catalog (`STUDENT` or `ADMIN`) |
| `GET` | `/api/menu` | List menus with optional `date`, `mealType`, `startDate`, `endDate`, `upcoming` |
| `GET` | `/api/menu/today` | Retrieve today's menu schedule |
| `POST` | `/api/feedback` | Submit 1–5 star rating for a `menuId` (derives `userId` from JWT) |
| `GET` | `/api/feedback/my` | View logged-in student's submitted feedback |
| `POST` | `/api/complaints` | Submit complaint (forces status `OPEN`, derives `userId` from JWT) |
| `GET` | `/api/complaints/my` | View logged-in student's complaints |
| `GET` | `/api/complaints/{id}/history` | View complaint timeline (`403` if student does not own it; `ADMIN` allowed) |

### Admin Endpoints (`ROLE_ADMIN`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/users` | List/search users (`?role=STUDENT&search=...`), password hashes excluded |
| `POST` | `/api/menu` | Add menu entry (using existing `mealId` or creating a new `mealName`) |
| `PUT` | `/api/menu/{menuId}` | Update scheduled menu entry |
| `DELETE` | `/api/menu/{menuId}` | Delete menu entry (`409 Conflict` if feedback references it) |
| `GET` | `/api/feedback` | View/filter feedback (`?date=&mealType=&maxRating=&search=`) |
| `GET` | `/api/complaints` | List/filter complaints (`?status=&search=`) |
| `GET` | `/api/complaints/admin/students/{userId}/complaints` | View specific student's complaints |
| `POST` | `/api/complaints/update-status` | Update status & append `COMPLAINT_UPDATES` record using authenticated `adminId` |
| `GET` | `/api/analytics/summary` | KPI totals and average rating |
| `GET` | `/api/analytics/meal-ratings` | Average rating per meal + `lowRated` flag (< 3.0) |
| `GET` | `/api/analytics/weekly-feedback` | 7-day daily feedback average & count series |
| `GET` | `/api/analytics/complaint-status` | Count & percentage per complaint status |
| `GET` | `/api/complaints/analytics/recurring` | Recurring complaint categories classified in SQL |

### Sample Request & Response Bodies

**`POST /api/login`**
```json
{
  "email": "aarav.sharma@hostel.edu",
  "password": "Student@123"
}
```
Response (`200 OK`):
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "expiresInMs": 86400000,
  "userId": 2,
  "fullName": "Aarav Sharma",
  "email": "aarav.sharma@hostel.edu",
  "role": "STUDENT"
}
```

**`POST /api/complaints/update-status`**
```json
{
  "complaintId": 3,
  "status": "IN_PROGRESS",
  "message": "Kitchen supervisor instructed to reduce oil content in lunch gravy."
}
```
Response (`200 OK`):
```json
{
  "updateId": 10,
  "complaintId": 3,
  "adminId": 1,
  "adminName": "Rajesh Kumar",
  "status": "IN_PROGRESS",
  "message": "Kitchen supervisor instructed to reduce oil content in lunch gravy.",
  "updatedAt": "2026-12-22T18:10:15.123"
}
```

---

## Setup & Installation Instructions

### 1. Oracle Database 21c Setup (`oracle21c`)
See [database/README_DATABASE.md](database/README_DATABASE.md) for full steps:
```bash
# Start existing Docker container (or run gvenzl/oracle-xe:21 if new)
docker start oracle21c

# Inspect existing schema safely (read-only)
docker exec -i oracle21c sqlplus <APP_USER>/<APP_PASSWORD>@//localhost:1521/XEPDB1 < database/00_inspect_schema.sql

# Apply schema and seed data once confirmed empty
docker exec -i oracle21c sqlplus <APP_USER>/<APP_PASSWORD>@//localhost:1521/XEPDB1 < database/01_schema.sql
docker exec -i oracle21c sqlplus <APP_USER>/<APP_PASSWORD>@//localhost:1521/XEPDB1 < database/02_seed_data.sql
```

Demo accounts created by `02_seed_data.sql` (stored as BCrypt hashes):
- **Admin:** `admin@hostelmess.com` / `Admin@123`
- **Student:** `aarav.sharma@hostel.edu` / `Student@123` (plus `priya.nair@hostel.edu`, `rohan.verma@hostel.edu`, `sneha.reddy@hostel.edu`, `vikram.patel@hostel.edu`)

### 2. Backend Startup (Port 8080)
Copy `.env.example` values and export environment variables (never commit real passwords or secrets):
```bash
export DB_URL="jdbc:oracle:thin:@localhost:1521/XEPDB1"
export DB_USERNAME="<YOUR_ORACLE_USER>"
export DB_PASSWORD="<YOUR_ORACLE_PASSWORD>"
export JWT_SECRET="$(openssl rand -base64 48)"
export JWT_EXPIRATION_MS="86400000"

cd backend
mvn spring-boot:run
```

### 3. Frontend Startup (Port 5173)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` requests automatically to `http://localhost:8080`.

---

## Testing Instructions

### Automated Backend Integration Tests
Runs Spring Security, JWT, RBAC, ownership checks, validation, menu delete protection, complaint history, and all 5 SQL analytics queries:
```bash
cd backend
mvn test
```

### Postman Manual Testing
Import `postman/SmartHostelMess.postman_collection.json`. Run **Login Student** and **Login Admin** first — their test scripts automatically store `studentToken` and `adminToken` as collection variables for subsequent requests.

---

## Screenshots
_Add application screenshots here after launching with your local Oracle 21c database:_
- Landing Page
- Student Dashboard & Daily Menu
- Submit Feedback & My Complaints Timeline
- Admin Dashboard & Menu Management
- Food Quality Analytics (Chart.js)

---

## Future Enhancements
- Email/push notifications when a complaint transitions to `IN_PROGRESS` or `RESOLVED`.
- Exportable PDF/CSV monthly food quality reports for hostel wardens.
- Refresh token rotation and logout token revocation list.
- Weekly recurring menu templates and dietary tags (Veg / Vegan / High-Protein).
- Flyway migrations for automated Oracle schema versioning.

---

## Resume Project Description
**Smart Hostel Mess Feedback & Food Quality Analytics System** | *Java 21, Spring Boot, Spring Security, JWT, Spring JDBC (`JdbcTemplate`), Oracle 21c, React.js, Chart.js*
- Engineered a full-stack role-based platform enabling students to rate daily hostel meals and track complaints, while administrators manage menus and monitor food quality KPIs.
- Designed a normalized 6-table Oracle 21c schema with identity columns, foreign keys, check constraints, and indexes; implemented all data access using parameterized `JdbcTemplate` SQL queries (zero ORM).
- Implemented stateless JWT authentication, BCrypt password hashing, strict RBAC (`ADMIN` vs `STUDENT`), server-side user attribution, and complaint ownership checks preventing IDOR vulnerabilities.
- Built a responsive React/Vite dashboard with Chart.js visualizations (bar, line, doughnut, and horizontal bar) powered by real-time Oracle SQL aggregations and verified backend behavior with MockMvc integration tests.

## Interview Explanation (Quick Pitch)
> "I built the Smart Hostel Mess Feedback & Food Quality Analytics System to solve a real campus problem where mess complaints and food feedback weren't tracked systematically. On the backend, I used Java 21, Spring Boot, Spring Security with stateless JWT tokens, BCrypt hashing, and **Spring JDBC (`JdbcTemplate`)** directly against **Oracle Database 21c** across 6 normalized tables — avoiding JPA/Hibernate so I had full control over SQL joins, indexes, and analytical aggregations. I focused heavily on security: deriving student and admin IDs strictly from the authenticated JWT principal instead of trusting frontend payloads, enforcing complaint ownership checks so one student can't read another's history, and protecting menu items from deletion when feedback references them. On the frontend, I built a responsive React + Vite SaaS dashboard with Axios interceptors for token attachment and 401 expiry handling, plus four Chart.js charts aggregating average meal ratings, 7-day quality trends, complaint status breakdown, and recurring issue categories computed directly in SQL."
