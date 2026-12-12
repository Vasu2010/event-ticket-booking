# Event Ticket Booking System

A full-stack Event Ticket Booking System developed using Python, FastAPI, SQLAlchemy, SQLite, and React.

The application allows users to register, log in, explore upcoming events, search and filter events, book tickets, view their bookings, and cancel bookings. Administrators can manage events and available seats.

## Features

### 1. User Authentication
- User registration and login
- Secure password hashing
- JWT-based authentication
- Role-based access control
- Admin and Normal User roles

### 2. Event Management
- View upcoming events
- Search events by name
- Filter events by venue and category
- Filter events by date and ticket price
- Create new events (Admin only)
- Update existing events (Admin only)
- Delete events (Admin only)
- Add seats to existing events (Admin only)
- Prevent duplicate event codes

### 3. Ticket Booking
- Book tickets for available events
- Select ticket quantity
- Validate ticket availability
- Prevent booking when seats are insufficient
- Prevent booking for past events
- Calculate total booking price
- Store booking time, ticket quantity, total price, and status
- View personal bookings
- Cancel bookings before the event starts
- Restore available seats after cancellation
- Prevent duplicate cancellations
- Restrict access to other users' bookings

### 4. Frontend
- User registration and login
- Explore events
- Search and discover events
- Book event tickets
- View My Bookings
- Cancel bookings
- Admin event management

## Technology Stack

### Backend
- Python 3.10
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- Passlib
- JWT Authentication

### Frontend
- React
- Vite
- JavaScript
- Tailwind CSS

### Testing and Development
- Pytest
- Git
- GitHub
- Visual Studio Code
- Swagger UI

## Project Structure

```text
event-ticket-booking/
│
├── app/
│   ├── auth.py
│   ├── bookings.py
│   ├── create_admin.py
│   ├── database.py
│   ├── dependencies.py
│   ├── events.py
│   ├── main.py
│   ├── models.py
│   ├── reset_password.py
│   ├── schemas.py
│   └── security.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   ├── Login.jsx
│   │   ├── main.jsx
│   │   └── MyBookings.jsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── tests/
│   ├── conftest.py
│   ├── test_auth.py
│   ├── test_bookings.py
│   ├── test_events.py
│   └── test_main.py
│
├── .gitignore
├── README.md
└── requirements.txt
```

## Installation and Setup

### Prerequisites

- Python 3.10 or higher
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone <your-github-repository-url>
cd event-ticket-booking
```

### 2. Create a Python Virtual Environment

```bash
python -m venv venv
```

Activate the virtual environment on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 4. Start the Backend Server

```bash
uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

Interactive API Documentation:

http://127.0.0.1:8000/docs

### 5. Install Frontend Dependencies

Open a new terminal:

```bash
cd frontend
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the frontend URL displayed in the terminal. It is usually:

http://localhost:5173

## Admin Account Setup

The application supports two roles:

- Admin
- Normal User

To create an Admin account:

1. Register a user account.
2. Open the project root directory in the terminal.
3. Run:

```bash
python -m app.create_admin
```

4. Follow the terminal instructions to promote the registered account to Admin.
5. Log in using the Admin account.

Admin users can create, update, and delete events and add seats.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate user and generate JWT |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/events/` | View upcoming events |
| GET | `/api/events/search` | Search and filter events |
| GET | `/api/events/{event_id}` | Retrieve event details |
| POST | `/api/events/` | Create an event (Admin) |
| PUT | `/api/events/{event_id}` | Update an event (Admin) |
| DELETE | `/api/events/{event_id}` | Delete an event (Admin) |
| POST | `/api/events/{event_id}/add-seats` | Add seats (Admin) |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/events/{event_id}/book` | Book event tickets |
| GET | `/api/bookings/me` | View personal bookings |
| POST | `/api/bookings/{booking_id}/cancel` | Cancel a booking |

Protected endpoints require JWT Bearer authentication.

## Running Automated Tests

The project uses Pytest for automated testing.

Run all tests from the project root:

```bash
python -m pytest -v
```

## Test Results

Latest verified automated test result:

- 32 tests passed
- 2 warnings

The test suite covers authentication, event management, ticket booking, booking cancellation, and validation.

## Database

The application uses SQLite as its database and SQLAlchemy as the ORM.

The database file is named:

`event_booking.db`

Database tables are initialized by the application.

## My AI Usage

ChatGPT was used as an AI assistant during development to understand the assessment requirements, learn implementation concepts, troubleshoot errors, review code, and improve the application.

AI-generated suggestions were reviewed and tested during development. The final implementation was verified using automated tests.

## License

This project was developed as part of the Incubyte Event Ticket Booking assessment.