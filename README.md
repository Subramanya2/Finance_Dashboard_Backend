# Finance Dashboard Backend

A robust finance data processing and access control backend built with **Node.js**, **Express**, **Sequelize**, and **SQLite**. Features role-based access control (RBAC), financial records management, dashboard analytics, JWT authentication, and auto-generated Swagger API documentation.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Database | SQLite (via Sequelize ORM) |
| Auth | JWT + bcrypt |
| Validation | express-validator |
| API Docs | Swagger (OpenAPI 3.0) |
| Security | Helmet, CORS |

## Quick Start

### 1. Clone & Install

```bash
git clone <repo-url>
cd finance-dashboard-backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Default `.env` values work out of the box for development.

### 3. Seed the Database

```bash
npm run seed
```

This creates:
- **3 users** (admin, analyst, viewer) with pre-set credentials
- **20 financial records** across various categories

**Default Credentials:**

| Role | Email | Password |
|---|---|---|
| Admin | admin@finance-app.com | admin123 |
| Analyst | analyst@finance-app.com | analyst123 |
| Viewer | viewer@finance-app.com | viewer123 |

### 4. Start the Server

```bash
npm run dev
```

The server starts at `http://localhost:3000`.

### 5. Explore the API

Open Swagger UI at **http://localhost:3000/api-docs** for interactive API documentation.

---

## Project Structure

```
finance-dashboard-backend/
├── src/
│   ├── config/database.js         # Sequelize + SQLite configuration
│   ├── models/
│   │   ├── index.js               # Model associations
│   │   ├── User.js                # User model (UUID, bcrypt hooks)
│   │   └── FinancialRecord.js     # Financial record (soft delete)
│   ├── middleware/
│   │   ├── auth.js                # JWT authentication
│   │   ├── rbac.js                # Role-based authorization
│   │   ├── validate.js            # Input validation handler
│   │   └── errorHandler.js        # Global error handler
│   ├── routes/
│   │   ├── auth.routes.js         # POST /register, /login
│   │   ├── user.routes.js         # User CRUD (admin only)
│   │   ├── record.routes.js       # Financial records CRUD
│   │   └── dashboard.routes.js    # Analytics endpoints
│   ├── controllers/               # Request/response handling
│   ├── services/                  # Business logic layer
│   ├── utils/ApiError.js          # Custom error class
│   └── app.js                     # Express app setup
├── seed.js                        # Database seeder
├── server.js                      # Entry point
└── package.json
```

---

## API Reference

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Login and get JWT token |

### Users

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/users/me` | Any role | Get own profile |
| GET | `/api/users` | Admin | List all users (paginated) |
| GET | `/api/users/:id` | Admin | Get user by ID |
| PUT | `/api/users/:id` | Admin | Update user role/status |
| DELETE | `/api/users/:id` | Admin | Delete a user |

### Financial Records

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/records` | Admin | Create a record |
| GET | `/api/records` | All | List records (filtered, paginated) |
| GET | `/api/records/:id` | All | Get single record |
| PUT | `/api/records/:id` | Admin | Update a record |
| DELETE | `/api/records/:id` | Admin | Soft-delete a record |

**Filter Parameters:** `type`, `category`, `startDate`, `endDate`, `minAmount`, `maxAmount`, `search`, `sortBy`, `order`, `page`, `limit`

### Dashboard Analytics

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/dashboard/summary` | Admin, Analyst | Total income, expenses, net balance |
| GET | `/api/dashboard/category-breakdown` | Admin, Analyst | Category-wise totals |
| GET | `/api/dashboard/trends` | Admin, Analyst | Monthly trends (12 months) |
| GET | `/api/dashboard/recent` | Admin, Analyst | Most recent records |

### Health Check

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | Public | Server status |

---

## Role-Based Access Control (RBAC)

| Action | Viewer | Analyst | Admin |
|---|---|---|---|
| View own profile | ✅ | ✅ | ✅ |
| View records | ✅ | ✅ | ✅ |
| Filter/search records | ✅ | ✅ | ✅ |
| View dashboard analytics | ❌ | ✅ | ✅ |
| Create records | ❌ | ❌ | ✅ |
| Update records | ❌ | ❌ | ✅ |
| Delete records | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |

---

## Authentication Flow

1. Register or login at `/api/auth/register` or `/api/auth/login`
2. Receive a JWT token in the response
3. Include token in subsequent requests:
   ```
   Authorization: Bearer <your-jwt-token>
   ```
4. Token expires after 24 hours (configurable via `JWT_EXPIRES_IN`)

---

## Data Models

### User

| Field | Type | Notes |
|---|---|---|
| id | UUID | Auto-generated primary key |
| name | String | 2–100 characters |
| email | String | Unique, validated |
| password | String | Hashed with bcrypt (12 rounds) |
| role | Enum | `admin`, `analyst`, `viewer` |
| status | Enum | `active`, `inactive` |

### Financial Record

| Field | Type | Notes |
|---|---|---|
| id | UUID | Auto-generated primary key |
| amount | Decimal(12,2) | Must be > 0 |
| type | Enum | `income`, `expense` |
| category | String | e.g., Salary, Rent, Groceries |
| date | DateOnly | Format: YYYY-MM-DD |
| description | Text | Optional |
| userId | UUID | Foreign key to User |
| deletedAt | Date | Soft delete timestamp |

---

## Error Handling

All errors return consistent JSON:

```json
{
  "success": false,
  "message": "Descriptive error message",
  "errors": [
    { "field": "email", "message": "Valid email is required" }
  ]
}
```

| Status Code | Meaning |
|---|---|
| 400 | Validation error / Bad request |
| 401 | Missing or invalid authentication |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Conflict (e.g., duplicate email) |
| 500 | Internal server error |

---

## Key Features

- **JWT Authentication** — Stateless token-based auth with bcrypt password hashing
- **RBAC Middleware** — Role checks enforced at the route level
- **Soft Deletes** — Financial records are soft-deleted (recoverable)
- **Pagination** — All list endpoints support `page` and `limit`
- **Advanced Filtering** — Records filterable by type, category, date range, amount range, and text search
- **Dashboard Analytics** — SQL aggregations for summaries, category breakdowns, and monthly trends
- **Swagger UI** — Interactive API documentation at `/api-docs`
- **Input Validation** — express-validator on all endpoints
- **Global Error Handling** — Consistent error responses with proper HTTP status codes

---

## Assumptions & Design Decisions

1. **SQLite** chosen for zero-config portability — easily swappable to PostgreSQL/MySQL via Sequelize config
2. **Role assignment at registration** allowed for demo purposes — in production, this should be admin-only
3. **Viewers** can read records but cannot access dashboard analytics (analysts and admins can)
4. **Soft deletes** on financial records to maintain audit trail — no permanent data loss
5. **All financial records are global** — any authenticated user can view all records (not user-scoped)
6. **Passwords** hashed with bcrypt (12 salt rounds) before storage

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | 3000 | Server port |
| `JWT_SECRET` | — | Secret key for JWT signing |
| `JWT_EXPIRES_IN` | 24h | Token expiration duration |
| `NODE_ENV` | development | Environment mode |
