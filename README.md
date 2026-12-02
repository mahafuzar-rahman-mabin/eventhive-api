# 🎉 EventHive – Event & Ticket Booking Platform

EventHive is a backend REST API for managing community events and ticket bookings. Organizers can create and manage their own events, while attendees can browse events, book tickets, and manage their bookings. The system keeps track of seat inventory automatically, so an event can never be overbooked.

---

## 🔗 Important Links

| Resource             | Link                                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------- |
| 🌐 Live API          | [https://YOUR-LIVE-URL.com](https://event-hive-teal.vercel.app)                                           |
| 💻 GitHub Repository | [https://github.com/YOUR-USERNAME/YOUR-REPO](https://github.com/mahafuzar-rahman-mabin/eventhive-api.git) |
| 🎥 Interview Video   | [▶️ Watch on Google Drive](https://drive.google.com/file/d/YOUR_VIDEO_1_ID/view?usp=sharing)              |

---

## ✨ Features Implemented

### 🔐 Authentication & Security

- User registration with role selection (`attendee` or `organizer`; defaults to `attendee`)
- Secure login with JWT token generation
- Passwords hashed with bcrypt and never returned in any response
- Auth middleware accepts both `Bearer <token>` and plain token in the `Authorization` header
- Proper `401` for missing/invalid/expired tokens and `403` for wrong role

### 👥 Role-Based Access Control

- **Attendee:** browse and search events, book tickets, view and cancel own bookings
- **Organizer:** everything an attendee can do (except booking their own events), plus create, update, and delete their own events
- Ownership checks: only the organizer who created an event can modify or delete it

### 🎫 Event Management

- Create events with title, description, category, date, location, seats, and price
- Public event listing, newest first
- Case-insensitive search by title or description
- Single event view including organizer details
- Partial updates: only the fields sent are changed
- **Smart seat adjustment:** when total seats change, available seats are recalculated based on tickets already sold; reducing seats below the sold count is rejected
- Events with confirmed bookings cannot be deleted, which preserves booking history

### 🎟️ Booking System

- Seat availability validated before every booking
- Total price calculated automatically from ticket count and event price
- Organizers cannot book tickets for their own events
- Bookings for past events are rejected
- Users can view their own booking history with event details
- Cancelling a booking returns the seats to the event; already-cancelled bookings and past events are handled with correct error responses
- Booking and cancellation run as database transactions to avoid inconsistent seat counts

### 🛡️ Data Integrity & Reliability

- Database-level `CHECK`, `UNIQUE`, `NOT NULL`, and foreign key constraints in addition to application checks
- All SQL queries are parameterized to prevent SQL injection
- Request validation using Zod with clear field-level error messages
- Centralized error handling with a custom `AppError` class; no stack traces or raw SQL errors are exposed
- Consistent response format across all endpoints
- Automatic `created_at` / `updated_at` timestamps

---

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Language:** TypeScript (strict mode)
- **Framework:** Express.js 5
- **Database:** PostgreSQL using the native `pg` driver (no ORM)
- **Auth:** jsonwebtoken + bcrypt
- **Validation:** Zod
- **Deployment:** Vercel

---

## 🏗️ Architecture

The project follows a feature-based modular structure with a layered flow:

**Route → Controller → Service → Repository**

Modules: `auth`, `events`, `bookings`. Shared code (middlewares, error class, config, response helpers) lives in separate folders.

---

## 🌐 API Endpoints

| #   | Method | Endpoint                      | Access                | Description                            |
| --- | ------ | ----------------------------- | --------------------- | -------------------------------------- |
| 1   | POST   | `/api/v1/auth/signup`         | Public                | Register a new user                    |
| 2   | POST   | `/api/v1/auth/login`          | Public                | Login and receive JWT                  |
| 3   | POST   | `/api/v1/events`              | Organizer             | Create an event                        |
| 4   | GET    | `/api/v1/events`              | Public                | List events (optional `?search=`)      |
| 5   | GET    | `/api/v1/events/:id`          | Public                | Get a single event with organizer info |
| 6   | PATCH  | `/api/v1/events/:id`          | Organizer (owner)     | Update an event                        |
| 7   | DELETE | `/api/v1/events/:id`          | Organizer (owner)     | Delete an event                        |
| 8   | POST   | `/api/v1/bookings`            | Authenticated         | Book tickets                           |
| 9   | GET    | `/api/v1/bookings`            | Authenticated         | View own bookings                      |
| 10  | PATCH  | `/api/v1/bookings/:id/cancel` | Authenticated (owner) | Cancel a booking                       |

---

## ⚙️ Setup Instructions

1. Clone the repository and open the project folder.
2. Install dependencies with `npm install`.
3. Create a `.env` file using `.env.example` as a reference.
4. Start the development server with `npm run dev`.
5. For production, run `npm run build` followed by `npm start`.

### Environment Variables

| Variable         | Description                    |
| ---------------- | ------------------------------ |
| `PORT`           | Port the server runs on        |
| `DATABASE_URL`   | PostgreSQL connection string   |
| `JWT_SECRET`     | Secret key used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime (e.g., `7d`)    |

---

## 🚨 HTTP Status Codes Used

| Code | Meaning                                      |
| ---- | -------------------------------------------- |
| 200  | Successful GET, PATCH, DELETE                |
| 201  | Resource created                             |
| 400  | Validation error or business-rule failure    |
| 401  | Missing, invalid, or expired token           |
| 403  | Insufficient role or not the resource owner  |
| 404  | Resource not found                           |
| 409  | Duplicate email or already-cancelled booking |
| 500  | Unexpected server error                      |

---

## 👤 Author

**Md. Mahafuzar Rahman Mabin**
Full-stack Developer
