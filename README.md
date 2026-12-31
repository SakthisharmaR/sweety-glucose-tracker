
# Sweety — Personal Blood Glucose Tracker

Sweety is a responsive full-stack web application that helps
users securely record, manage, and analyze their daily blood
glucose readings.

Built as a technical assignment for the Junior Full Stack
Developer — JavaScript & AI position at Kenpath.


## Live Demo

- **Live Application:** https://sweety-health-tracker.netlify.app
- **Backend API:** https://sweety-glucose-tracker-nrbf.onrender.com/api/health

### Demo Credentials

- **Email:** demo@example.com
- **Password:** Demo@12345

The demo account contains 240 synthetic glucose readings
across 60 days for exploring dashboards and reports.

### Cloud Deployment

| Component | Platform |
|---|---|
| Frontend | Netlify |
| Backend | Render |
| Database | Neon PostgreSQL |
| Version Control | GitHub |

**Note:** The backend uses Render's free hosting tier.
The initial request after inactivity may take longer
due to cold starts.

All demo glucose readings are synthetic and intended
for demonstration purposes only.

## Features

### Authentication
- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected routes
- User-specific data isolation

### Glucose Management
- Create, view, update, and delete glucose readings
- Four predefined daily reading slots
- Maximum four readings per day
- Duplicate slot prevention
- Integer glucose values between 40 and 600 mg/dL
- Future date validation
- Clear validation and error messages

### Dashboard and Reports
- Interactive glucose visualization
- Daily reports
- Month-to-date reports
- Previous calendar month reports
- Highest, lowest, average, and total reading count
- Average rounded to one decimal place
- Friendly empty states

### User Experience
- Responsive desktop and mobile interface
- Custom branding and favicon
- Toast notifications
- Loading and error states
- Route-based lazy loading and code splitting

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| API Integration | Axios |
| Visualization | Recharts |
| Animation | Motion |
| Icons | Lucide React |
| Testing | Jest, Supertest |
| Version Control | Git, GitHub |

## Architecture

```text
React Frontend
      |
      | HTTP / REST API
      v
Express Backend
      |
      | JWT Authentication
      | Request Validation
      | Business Logic
      v
PostgreSQL Database
```

The application follows a client-server architecture
with separation between presentation, API controllers,
middleware, validation, and database operations.

## Project Structure

```text
Sweety/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.js
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── .env.example
│   ├── .env.test.example
│   ├── app.js
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 22.12+ (or a supported newer version)
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/SakthisharmaR/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

### 2. Configure the Database

Create a PostgreSQL database:

```bash
psql -U postgres -c "CREATE DATABASE sweety_db;"
```

From the project root, initialize the database schema:

```bash
psql -U postgres -d sweety_db -f server/database/schema.sql
```

### 3. Configure the Backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env`.

Configure the following environment variables:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=sweety_db
JWT_SECRET=replace_with_a_secure_random_secret
CLIENT_URL=http://localhost:5173
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Use the generated value as JWT_SECRET.

### 4. Seed Demo Data

From the server directory:

```bash
npm run seed
```

The seed script creates a demo account and sample
glucose readings covering approximately 60 days.

### 5. Start the Backend

```bash
npm run dev
```

Backend URL: http://localhost:5000

Health endpoint: http://localhost:5000/api/health

### 6. Configure the Frontend

Open a separate terminal from the project root:

```bash
cd client
npm install
```

Copy `.env.example` to `.env`.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Application URL: http://localhost:5173

## Demo Credentials

| Field | Value |
|---|---|
| Email | demo@example.com |
| Password | Demo@12345 |

These credentials are intended only for local demonstration.

## API Reference

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Get authenticated user |

### Glucose Readings

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/readings | List user readings |
| POST | /api/readings | Create a reading |
| GET | /api/readings/:id | Get a reading |
| PUT | /api/readings/:id | Update a reading |
| DELETE | /api/readings/:id | Delete a reading |

Example reading payload:

```json
{
  "reading_date": "2026-12-15",
  "slot": "morning",
  "value": 105
}
```

Supported reading slots:

- morning
- after_breakfast
- after_lunch
- after_dinner

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/reports/daily | Selected date report |
| GET | /api/reports/mtd | Month-to-date report |
| GET | /api/reports/monthly | Previous month report |

Example:

```text
GET /api/reports/daily?date=2026-12-15
```

Protected endpoints require the following header:

```text
Authorization: Bearer <JWT_TOKEN>
```

## Database Design

The application uses two primary tables:

### Users

Stores user identity, email, hashed password,
and account creation timestamp.

### Readings

Stores user ID, reading date, reading slot,
glucose value, and timestamps.

Database-level constraints enforce valid glucose values,
valid reading slots, and uniqueness for each user's
date and slot combination.

The relationship between users and readings is
one-to-many.

## Testing

The backend uses Jest and Supertest for integration
testing against a dedicated PostgreSQL test database.

### Configure the Test Database

From the project root:

```bash
psql -U postgres -c "CREATE DATABASE sweety_test_db;"
psql -U postgres -d sweety_test_db -f server/database/schema.sql
```

Navigate to the server directory:

```bash
cd server
```

Copy `.env.test.example` to `.env.test` and configure
the PostgreSQL credentials.

Ensure DB_NAME is set to sweety_test_db.

Never run integration tests against the main database.

### Run Automated Tests

```bash
npm test
```

### Generate Coverage Report

```bash
npm run test:coverage
```

### Test Results

| Metric | Result |
|---|---|
| Automated test suites | 3 passed |
| Automated tests | 49/49 passed |
| Manual functional checks | 31/31 passed |
| Statement coverage | 86.31% |
| Branch coverage | 79.56% |
| Function coverage | 84% |
| Line coverage | 86.25% |
| Frontend ESLint | Passed |
| Production build | Passed |

### Frontend Verification

From the client directory:

```bash
npm run lint
npm run build
```

## Performance Optimization

Route-based lazy loading and React Suspense were
implemented to reduce the main JavaScript bundle.

| Metric | Before | After |
|---|---|---|
| Main JS bundle | 891.93 KB | 340.88 KB |
| Gzip size | 274.24 KB | 111.87 KB |
| Observed build time | 976 ms | 722 ms |

The main JavaScript bundle was reduced by approximately
61.8%. Individual page bundles are loaded on demand.

These measurements represent local build results,
not production network performance benchmarks.

## Security

- Password hashing using bcrypt
- JWT token verification
- Protected API endpoints
- Parameterized SQL queries
- User-level data isolation
- Server-side input validation
- Database integrity constraints
- Environment-based secret management
- Dedicated integration test database

## Assumptions and Design Decisions

- Glucose measurements are stored in mg/dL.
- The application uses the Asia/Kolkata timezone
  for determining the current calendar date.
- Each user can record one reading per slot per day.
- Month-to-date reports include the first day of the
  selected month through the selected date.
- Monthly reports cover the complete previous
  calendar month relative to the selected date.
- Reports are intended for personal tracking,
  not medical diagnosis.


## Application Screenshots

### Authentication

| Login | Registration |
|---|---|
| ![Login](screenshots/login.png) | ![Registration](screenshots/register.png) |

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Glucose Readings Management

![Readings](screenshots/readings.png)

### Add Glucose Reading

![Add Reading](screenshots/add-reading.png)

### Daily Report

![Daily Report](screenshots/daily-report.png)

### Month-to-Date Report

![MTD Report](screenshots/mtd-report.png)

### Monthly Report

![Monthly Report](screenshots/monthly-report.png)

### Mobile Responsive Design

![Mobile Responsive Design](screenshots/mobile.png)


## Future Improvements

- Docker-based deployment
- Automated frontend and end-to-end tests
- Pagination for large reading histories
- Export reports as CSV or PDF
- Email reminders for glucose readings
- Doctor and patient role management
- Refresh token authentication
- CI/CD integration

## Disclaimer

Sweety is a personal glucose tracking application
developed for educational and technical demonstration
purposes. It is not a medical diagnostic tool or a
substitute for professional medical advice.

## Author

Sakthisharma R

Computer Science and Engineering — Cybersecurity

Developed as a full-stack technical assignment
for Kenpath.
