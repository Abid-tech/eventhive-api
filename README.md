# Event Management API

A RESTful Event Management API built with **Node.js, Express.js, TypeScript, and PostgreSQL**. The application allows users to register, authenticate, create and manage events, book event tickets, view their bookings, and cancel bookings.

The API implements JWT-based authentication, role-based authorization, event ownership verification, database transactions, and seat availability management.

---

## Live Deployment

**Live API URL:** `https://phassignment-chi.vercel.app/`

**Interview / Project Explanation Video:** [Watch the interview video](https://drive.google.com/file/d/1SmPw-UlPwD4yHcctdKTseYwDhodAhBmG/view?usp=drivesdk)


---

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | Backend framework |
| TypeScript | Type safety and maintainable code |
| PostgreSQL | Relational database |
| Neon | Cloud PostgreSQL hosting |
| JWT (jsonwebtoken) | Authentication |
| bcryptjs | Password hashing |
| pg | PostgreSQL database driver |

---

## Features

### Authentication & User Management
- User registration with name, email, password, and role.
- Secure password hashing using bcrypt.
- User login with JWT authentication.
- Role-based access control.
- Supports both `Bearer <token>` and plain JWT authorization headers.

### Event Management
- Organizers can create events.
- Organizers can update their own events.
- Organizers can delete their own events if no confirmed bookings exist.
- Anyone can view all events.
- Search events by title or description.
- View individual event details with organizer information.
- Automatic available-seat initialization when an event is created.

### Booking Management
- Attendees and organizers can book tickets for events.
- Organizers cannot book their own events.
- Prevents bookings for events that have already started.
- Prevents booking more tickets than the available seats.
- Automatically calculates booking total price.
- Users can view only their own bookings.
- Users can cancel their own bookings before the event starts.
- Cancelled bookings automatically restore available seats.
- Prevents duplicate cancellation.

### Database & Security
- JWT authentication middleware.
- Role-based authorization middleware.
- Event ownership verification.
- Passwords are never returned in API responses.
- Parameterized SQL queries.
- Database transactions for booking, cancellation, and event operations.
- Row locking to help prevent concurrent booking conflicts.
- Database constraints for data integrity.

---

## User Roles

The application supports two roles:

| Role | Permissions |
|---|---|
| `attendee` | View events, book tickets, view own bookings, cancel own bookings |
| `organizer` | Create events, manage own events, view events, book other organizers' events, view own bookings, cancel own bookings |

**Important:** Organizers cannot book events they created. Users can only update or delete events they own, and users can only view or cancel their own bookings.

---


**Architecture flow:**

```text
Client / Postman
      |
      v
    Routes
      |
      v
  Middleware
      |
      v
  Controllers
      |
      v
   Services
      |
      v
  PostgreSQL
```

- **Routes:** Define API endpoints and attach middleware.
- **Middleware:** Handle authentication, authorization, and errors.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Contain business logic and database operations.
- **Database:** Stores users, events, and bookings.

---

## Database Schema

The application uses three main tables.

### 1. Users

| Column | Description |
|---|---|
| id | Primary key |
| name | User's full name |
| email | Unique email address |
| password | Hashed password |
| role | `attendee` or `organizer` |
| created_at | Account creation timestamp |
| updated_at | Last update timestamp |

### 2. Events

| Column | Description |
|---|---|
| id | Primary key |
| title | Event title |
| description | Event description |
| category | Event category |
| date | Event date and time |
| location | Event location |
| total_seats | Total event capacity |
| available_seats | Remaining available seats |
| price | Price per ticket |
| organizer_id | Foreign key referencing users |
| created_at | Event creation timestamp |
| updated_at | Last update timestamp |

### 3. Bookings

| Column | Description |
|---|---|
| id | Primary key |
| event_id | Foreign key referencing events |
| attendee_id | Foreign key referencing users |
| tickets_booked | Number of tickets booked |
| total_price | Total booking price |
| status | `confirmed` or `cancelled` |
| created_at | Booking creation timestamp |
| updated_at | Last update timestamp |

**Database relationships:**

- One organizer can create multiple events.
- One event can have multiple bookings.
- One user can have multiple bookings.
- Deleting an event cascades to its associated bookings, but the application prevents deletion when confirmed bookings exist.

---

# Installation & Setup

## Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) (LTS version 22.x or 24.x)
- npm
- [Git](https://git-scm.com/)
- A PostgreSQL database (Neon is recommended)
- Postman or another API testing tool

Check your Node.js and npm versions:

```bash
node -v
npm -v
```

## 1. Clone the Repository

```bash
git clone https://github.com/Abid-tech/eventhive-api.git
```

Navigate to the project directory:

```bash
cd event-management-api
```

## 2. Install Dependencies

```bash
npm install
```

## 3. Configure Environment Variables

Create a `.env` file in the root directory.

Copy the contents of `.env.example` and provide your actual configuration.

### `.env.example`

```env
# Server Configuration
PORT=5000

# PostgreSQL Database
DATABASE_URL=postgresql://username:password@host/database?sslmode=verify-full

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

**Environment variable descriptions:**

| Variable | Description |
|---|---|
| `PORT` | Port on which the server runs |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | JWT expiration duration |

> Never commit your actual `.env` file or expose your JWT secret. Use a strong, randomly generated secret in production.

## 4. Configure PostgreSQL

Create a PostgreSQL database using Neon or another PostgreSQL provider.

Copy your database connection string and add it to `DATABASE_URL` in your `.env` file.


Make sure your application creates the required tables:

- `users`
- `events`
- `bookings`

If your project uses automatic table initialization, start the application after configuring the database. Otherwise, execute your database schema SQL before starting the server.

## 5. Run the Application

For development:

```bash
npm run dev
```

For production:

```bash
npm run build
npm start
```

The server should start at:

```text
http://localhost:5000
```

The API base URL is:

```text
http://localhost:5000/api/v1
```

---

# API Documentation

**Base URL:**

```text
/api/v1
```

All request and response bodies use JSON.

## Authentication

Protected endpoints require a valid JWT token.


### Authentication Error Responses

| Status | Description |
|---|---|
| 401 Unauthorized | Missing, invalid, malformed, or expired JWT |
| 403 Forbidden | Authenticated user does not have the required role or permission |

---

# 1. Authentication Endpoints

## 1.1 Register User

**Endpoint:** `POST /api/v1/auth/signup`

**Access:** Public

### Request Body

```json
{
  "name": "Sarah Connor",
  "email": "sarah@example.com",
  "password": "password123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`.

Allowed roles:
- `attendee`
- `organizer`

### Success Response (201 Created)

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@example.com",
    "role": "organizer",
    "created_at": "2026-12-01T10:00:00.000Z",
    "updated_at": "2026-12-01T10:00:00.000Z"
  }
}
```

### Error Responses

| Status | Description |
|---|---|
| 400 | Invalid or missing input |
| 409 | Email already registered |
| 500 | Internal server error |

**Security:** Passwords are hashed using bcrypt and are never returned in the response.

---

## 1.2 Login User

**Endpoint:** `POST /api/v1/auth/login`

**Access:** Public

### Request Body

```json
{
  "email": "sarah@example.com",
  "password": "password123"
}
```

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "YOUR_JWT_TOKEN",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@example.com",
      "role": "organizer"
    }
  }
}
```

### Error Responses

| Status | Description |
|---|---|
| 400 | Missing or invalid input |
| 401 | Invalid email or password |
| 500 | Internal server error |

---

# 2. Event Endpoints

## 2.1 Create Event

**Endpoint:** `POST /api/v1/events`

**Access:** Protected (`organizer` only)

### Request Headers

```http
Authorization: Bearer JWT_TOKEN
```

### Request Body

```json
{
  "title": "TypeScript Masterclass",
  "description": "A complete TypeScript workshop for developers.",
  "category": "Technology",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 100,
  "price": 1500
}
```

**Notes:**
- `organizer_id` is automatically taken from the authenticated user's JWT.
- `available_seats` is initialized to the value of `total_seats`.
- `price` can be zero for free events.

### Success Response (201 Created)

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "A complete TypeScript workshop for developers.",
    "category": "Technology",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 100,
    "available_seats": 100,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-12-01T10:00:00.000Z",
    "updated_at": "2026-12-01T10:00:00.000Z"
  }
}
```

### Error Responses

| Status | Description |
|---|---|
| 400 | Validation failure |
| 401 | Missing or invalid JWT |
| 403 | User is not an organizer |

---

## 2.2 Get All Events

**Endpoint:** `GET /api/v1/events`

**Access:** Public

Returns all available events, sorted by newest first.

### Optional Query Parameter

| Parameter | Description |
|---|---|
| `search` | Case-insensitive partial search in event title and description |

### Example Requests

Get all events:

```http
GET /api/v1/events
```

Search events:

```http
GET /api/v1/events?search=TypeScript
```

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Masterclass",
      "description": "A complete TypeScript workshop for developers.",
      "category": "Technology",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 100,
      "available_seats": 100,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-12-01T10:00:00.000Z",
      "updated_at": "2026-12-01T10:00:00.000Z"
    }
  ]
}
```

If no events are available or no events match the search:

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": []
}
```

---

## 2.3 Get Single Event

**Endpoint:** `GET /api/v1/events/:id`

**Access:** Public

### Example Request

```http
GET /api/v1/events/1
```

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "A complete TypeScript workshop for developers.",
    "category": "Technology",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 100,
    "available_seats": 100,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@example.com"
    },
    "created_at": "2026-12-01T10:00:00.000Z",
    "updated_at": "2026-12-01T10:00:00.000Z"
  }
}
```

### Error Responses

| Status | Description |
|---|---|
| 400 | Invalid event ID |
| 404 | Event not found |

---

## 2.4 Update Event

**Endpoint:** `PATCH /api/v1/events/:id`

**Access:** Protected (`organizer` role and event owner)

Only the organizer who created the event can update it.

### Request Headers

```http
Authorization: Bearer JWT_TOKEN
```

### Request Body

Only include the fields you want to update.

Example:

```json
{
  "title": "Advanced TypeScript Masterclass",
  "price": 2000
}
```

Allowed fields:

| Field | Description |
|---|---|
| `title` | Updated event title |
| `description` | Updated event description |
| `category` | Updated event category |
| `date` | Updated event date and time |
| `location` | Updated event location |
| `total_seats` | Updated total capacity |
| `price` | Updated ticket price |

**Business Rules:**
- At least one valid field must be provided.
- Existing values remain unchanged if omitted.
- `available_seats` is recalculated if `total_seats` changes.
- The new total seat count cannot be lower than the number of confirmed tickets already sold.
- Changing the event price does not modify existing bookings.

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "Advanced TypeScript Masterclass",
    "description": "A complete TypeScript workshop for developers.",
    "category": "Technology",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 100,
    "available_seats": 100,
    "price": "2000.00",
    "organizer_id": 1,
    "created_at": "2026-12-01T10:00:00.000Z",
    "updated_at": "2026-12-02T10:00:00.000Z"
  }
}
```

### Error Responses

| Status | Description |
|---|---|
| 400 | Invalid input, empty body, or total seats below tickets sold |
| 401 | Missing or invalid JWT |
| 403 | User is not the event owner |
| 404 | Event not found |

---

## 2.5 Delete Event

**Endpoint:** `DELETE /api/v1/events/:id`

**Access:** Protected (`organizer` role and event owner)

### Request Headers

```http
Authorization: Bearer JWT_TOKEN
```

### Example Request

```http
DELETE /api/v1/events/1
```

### Business Rules

- Only the event's organizer can delete it.
- Events with confirmed bookings cannot be deleted.
- Events with only cancelled bookings can be deleted.
- Associated cancelled bookings are automatically deleted through the database's `ON DELETE CASCADE` constraint.

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

### Error Responses

| Status | Description |
|---|---|
| 400 | Event has confirmed bookings or invalid event ID |
| 401 | Missing or invalid JWT |
| 403 | User is not the event owner |
| 404 | Event not found |

---

# 3. Booking Endpoints

## 3.1 Book Event Tickets

**Endpoint:** `POST /api/v1/bookings`

**Access:** Protected (`attendee` or `organizer`)

### Request Headers

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Request Body

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

### Business Rules

1. The event must exist.
2. Organizers cannot book their own events.
3. The event must not have already started.
4. Sufficient available seats must exist.
5. Total price is calculated as:

   `total_price = event.price * tickets_booked`

6. Available seats are automatically decreased.
7. The booking status is initialized as `confirmed`.

### Success Response (201 Created)

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-12-01T11:15:00.000Z",
    "updated_at": "2026-12-01T11:15:00.000Z"
  }
}
```

### Error Responses

| Status | Description |
|---|---|
| 400 | Invalid input, event already started, or insufficient seats |
| 401 | Missing or invalid JWT |
| 403 | Organizer attempts to book their own event |
| 404 | Event not found |

---

## 3.2 Get User Bookings

**Endpoint:** `GET /api/v1/bookings`

**Access:** Protected (any authenticated user)

Returns only the bookings belonging to the authenticated user, sorted by newest first.

### Request Headers

```http
Authorization: Bearer JWT_TOKEN
```

### Example Request

```http
GET /api/v1/bookings
```

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-12-01T11:15:00.000Z"
    }
  ]
}
```

If the authenticated user has no bookings:

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": []
}
```

### Error Responses

| Status | Description |
|---|---|
| 401 | Missing or invalid JWT |

---

## 3.3 Cancel Booking

**Endpoint:** `PATCH /api/v1/bookings/:id/cancel`

**Access:** Protected (any authenticated user who owns the booking)

### Request Headers

```http
Authorization: Bearer JWT_TOKEN
```

### Example Request

```http
PATCH /api/v1/bookings/1/cancel
```

No request body is required.

### Business Rules

1. The booking must exist.
2. Only the user who owns the booking can cancel it.
3. Already cancelled bookings cannot be cancelled again.
4. The event must not have already started.
5. The booking status changes from `confirmed` to `cancelled`.
6. The cancelled tickets are returned to the event's available seats.

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-12-01T11:15:00.000Z",
    "updated_at": "2026-12-01T12:00:00.000Z"
  }
}
```

### Error Responses

| Status | Description |
|---|---|
| 400 | Invalid booking ID or event already started |
| 401 | Missing or invalid JWT |
| 403 | Booking belongs to another user |
| 404 | Booking not found |
| 409 | Booking has already been cancelled |

---

# API Endpoint Summary

| HTTP Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/signup` | Public |
| POST | `/api/v1/auth/login` | Public |
| POST | `/api/v1/events` | Organizer |
| GET | `/api/v1/events` | Public |
| GET | `/api/v1/events/:id` | Public |
| PATCH | `/api/v1/events/:id` | Event owner (organizer) |
| DELETE | `/api/v1/events/:id` | Event owner (organizer) |
| POST | `/api/v1/bookings` | Attendee / Organizer |
| GET | `/api/v1/bookings` | Authenticated user |
| PATCH | `/api/v1/bookings/:id/cancel` | Booking owner |

**Total API endpoints: 10**

---

# Error Handling

The API uses consistent JSON responses for errors.

Example:

```json
{
  "success": false,
  "message": "Event not found"
}
```

Common HTTP status codes:

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource successfully created |
| 400 | Bad request or validation failure |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 500 | Internal server error |

---

# Important Business Logic

### 1. Seat Availability Management

When an attendee books tickets:

```text
available_seats = available_seats - tickets_booked
```

When an attendee cancels a confirmed booking:

```text
available_seats = available_seats + tickets_booked
```

### 2. Preventing Overbooking

Database transactions and row-level locking (`SELECT ... FOR UPDATE`) are used when booking or cancelling tickets.

This helps prevent multiple concurrent requests from booking more tickets than the event has available.

### 3. Event Deletion Protection

An event cannot be deleted if it has any confirmed bookings.

Cancelled bookings are automatically removed when their event is deleted through the foreign key's `ON DELETE CASCADE` behavior.

### 4. Booking Price Preservation

The booking's `total_price` is stored when the booking is created.

Changing the event's ticket price later does not change the price of existing bookings.

### 5. Ownership Verification

The authenticated user's ID is extracted from the verified JWT rather than accepting user IDs from the request body.

This prevents users from modifying or cancelling resources that belong to other users.

---

# Security Considerations

- Passwords are hashed using bcrypt.
- JWT tokens are verified before accessing protected routes.
- Role-based middleware restricts access to organizer-only operations.
- Event ownership is verified before updating or deleting events.
- Booking ownership is verified before cancellation.
- SQL queries use parameterized values to help prevent SQL injection.
- Sensitive user information, especially passwords, is excluded from API responses.
- Database transactions help maintain consistency when multiple related records are updated.

---



---

## License

This project was developed as an academic/educational project. All rights reserved unless otherwise specified.
