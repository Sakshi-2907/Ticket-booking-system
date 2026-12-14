# StagePass — Ticket Booking System

StagePass is a full-stack, concurrency-safe event discovery and ticket booking web application built with React, TypeScript, Tailwind CSS, Express, and MongoDB.

![TypeScript](https://img.shields.io/badge/TypeScript-5.9%20%2F%207.0-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Jest](https://img.shields.io/badge/Jest_%26_Supertest-Tested-C21325?style=flat-square&logo=jest&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest_%26_RTL-Tested-6E9F18?style=flat-square&logo=vitest&logoColor=white)

## About the Project

StagePass provides a responsive Midnight Navy & Cyan/Amber experience for browsing upcoming live events, filtering by category, venue, date window, and ticket price, reserving whole-number tickets with atomic seat protection, and managing personal bookings. Administrators manage event listings, schedules, pricing, and seat inventory from a dedicated Admin Console.

## Features

- **Authentication & RBAC**: User registration and login with `bcrypt` password hashing, JWT authentication, live database role verification, and forced `"user"` role on public registration.
- **Event Discovery & Search**: Top-bar pill navigation, hero search bar, instant category quick-filter pills, collapsible advanced filters (venue, date range, price range, sorting), pagination, and skeleton loading states.
- **Event Details & Atomic Booking**: Ticket-stub event cards with seat availability meters, interactive quantity steppers (`1x`, `2x`, `4x`), locked-in booking unit pricing, sold-out/past-event guards, and instant booking confirmation with toast notifications.
- **Personal Ticket Wallet (My Bookings)**: Booking summary KPIs, status filter tabs (`All`, `Confirmed`, `Cancelled`), and pre-event cancellation with modal confirmation that restores seats exactly once and prevents double cancellation.
- **Admin Console**: Role-protected dashboard with occupancy & inventory KPIs, event creation/editing forms, atomic seat additions (`+10`, `+25`, `+50`, `+100`), and safe event deletion (blocked with `409` if bookings exist).

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router 7, Axios, Lucide React |
| **Backend** | Node.js, Express 5, TypeScript 5.9, Zod, Helmet, CORS, `dotenv`, `bcrypt`, `jsonwebtoken` |
| **Database** | MongoDB (Atlas replica set or standalone fallback) with Mongoose 9 |
| **Testing** | Backend: Jest 30, `ts-jest`, Supertest 7 &bull; Frontend: Vitest 5, React Testing Library, jsdom |

## Screenshots

| View | Preview |
| --- | --- |
| **Login** | ![StagePass Login](event-ticket-booking/screenshots/login.png) |
| **Register** | ![StagePass Register](event-ticket-booking/screenshots/register.png) |
| **Event Discovery** | ![StagePass Events Discovery](event-ticket-booking/screenshots/events-discovery.png) |
| **Booking Modal** | ![StagePass Booking Modal](event-ticket-booking/screenshots/booking-modal.png) |
| **Event Details** | ![StagePass Event Details](event-ticket-booking/screenshots/event-details.png) |
| **My Bookings** | ![StagePass My Bookings](event-ticket-booking/screenshots/my-bookings.png) |
| **Admin Console** | ![StagePass Admin Console](event-ticket-booking/screenshots/admin-console.png) |
| **Create Event** | ![StagePass Create Event](event-ticket-booking/screenshots/create-event.png) |
| **Mobile Navigation** | ![StagePass Mobile View](event-ticket-booking/screenshots/mobile-events.png) |

## Installation & Setup

### 1. Environment Variables

Create `backend/.env` from [`backend/.env.example`](backend/.env.example) with your own credentials (never commit or share real `.env` files):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/event_ticket_booking?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:5173
```

*(Optional)* Create `frontend/.env` from [`frontend/.env.example`](frontend/.env.example):

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 2. Backend Setup & Seed Scripts

`BookingService` uses MongoDB transactions on replica sets (e.g., MongoDB Atlas) and automatically falls back to atomic conditional updates with compensating rollback on standalone MongoDB instances.

```powershell
cd backend
npm install
npm run seed:events                       # Inserts 5 upcoming sample events (idempotent)
npm run seed:admin -- user@example.com    # Promotes an existing registered user to admin
npm run dev                               # Starts API at http://localhost:5000
```

### 3. Frontend Setup

```powershell
cd frontend
npm install
npm run dev                               # Starts StagePass UI at http://localhost:5173
```

## API Overview

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API and database health status |
| `POST` | `/api/auth/register` | Public | Register a new `"user"` account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Authenticated | Fetch current user profile |
| `GET` | `/api/events` | Authenticated | List upcoming events with pagination & sorting |
| `GET` | `/api/events/search` | Authenticated | Search/filter upcoming events by name, venue, category, date, and price |
| `GET` | `/api/events/:id` | Authenticated | Get single event details |
| `POST` | `/api/events` | Admin | Create a new future event with unique `eventCode` |
| `PUT` | `/api/events/:id` | Admin | Update event details (`totalSeats >= bookedSeats`) |
| `POST` | `/api/events/:id/add-seats` | Admin | Atomically increase `totalSeats` and `availableSeats` |
| `DELETE` | `/api/events/:id` | Admin | Delete an event without existing bookings |
| `POST` | `/api/events/:id/book` | Authenticated | Book tickets atomically (`{ tickets }`) |
| `POST` | `/api/bookings` | Authenticated | Alias to create booking (`{ eventId, tickets }`) |
| `GET` | `/api/bookings/me` | Authenticated | List logged-in user's bookings (`GET /api/bookings` alias supported) |
| `GET` | `/api/bookings/:id` | Owner | Get a single booking owned by the caller |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancel confirmed booking before event start & restore seats (`PATCH` alias supported) |

## Testing

```powershell
# Backend typecheck, tests & coverage
cd backend
npm run typecheck
npm test
npx jest --coverage

# Frontend typecheck, unit/integration tests & production build
cd frontend
npm run typecheck
npm test
npm run build
```

- **Backend**: `13 / 13` Jest suites (`108 / 108` tests) passing (`90.56%` statement coverage; HTTP suites mock Mongoose models/sessions while model suites validate schemas and indexes directly).
- **Frontend**: `4 / 4` Vitest + React Testing Library suites (`11 / 11` tests) passing (mocking service modules), `tsc -b --noEmit` passing, and Vite production build (`npm run build`) succeeding cleanly.

## My AI Usage

- **Tools Used**: Antigravity AI coding assistant and ChatGPT.
- **How AI Assisted**:
  - **Backend TDD Alignment**: Added Red-Green-Refactor test cases and route bindings for `/api/events/search`, `/api/events/:id/book`, `/api/bookings/me`, and `/api/bookings/:id/cancel`, plus duplicate-key race tests and seed tests.
  - **Frontend Redesign (`StagePass`)**: Designed and implemented the Midnight Navy + Cyan/Amber glassmorphic UI, top-bar navigation layout, split-screen auth pages, ticket-stub cards, interactive quantity stepper, toast notifications, and Admin Console KPIs.
  - **Frontend Testing & Verification**: Configured Vitest + React Testing Library tests for auth, discovery/booking, cancellation, and admin flows, and ran live API and headless Chrome viewport checks.
- **Manual Review & Honest Process Note**: This project was built inside a copied workspace from an existing baseline backend; all backend routes, business rules, frontend components, test results, and screenshots were verified directly after edits.
- 
