# Event Ticket Booking System

A full-stack Event Ticket Booking System built using **Python, FastAPI, SQLAlchemy, SQLite, and React**. The application allows users to explore events, book tickets, manage their bookings, and cancel bookings. Administrators can manage events and available seats.

## Features

### Authentication and Authorization
- User registration and login
- Password hashing
- JWT-based authentication
- Role-based access control (Admin and Normal User)
- Protected API endpoints

### Event Management
- Create, view, update, and delete events
- View upcoming events
- Search events by name
- Filter events by venue, category, date, and ticket price
- Add additional seats to existing events
- Prevent duplicate event codes

### Ticket Booking
- Book tickets for available events
- Validate ticket quantity
- Prevent bookings when seats are insufficient
- Prevent booking past events
- Calculate total booking price
- Store booking time and booking status
- View personal bookings
- Cancel bookings before the event starts
- Restore available seats after cancellation
- Prevent duplicate cancellations
- Restrict users from accessing other users' bookings

### Frontend
- User registration and login
- Explore upcoming events
- Event search and filtering
- Ticket booking interface
- My Bookings page
- Booking cancellation
- Admin event management

## Tech Stack

**Backend**
- Python 3.10
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- JWT Authentication
- Passlib

**Frontend**
- React
- Vite
- Tailwind CSS
- JavaScript

**Testing and Tools**
- Pytest
- Git and GitHub
- VS Code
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
│   ├── schemas.py
│   └── security.py
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── tests/
│   ├── conftest.py
│   ├── test_auth.py
│   ├── test_bookings.py
│   ├── test_events.py
│   └── test_main.py
│
├── .gitignore
├── requirements.txt
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd event-ticket-booking
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

Activate on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the Backend

```bash
uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

Swagger API Documentation:

`http://127.0.0.1:8000/docs`

### 5. Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL displayed in the terminal, usually:

`http://localhost:5173`

## Admin Setup

1. Register a normal user account.
2. From the project root, run:

```bash
python -m app.create_admin
```

3. Follow the terminal instructions to promote the registered account to Admin.
4. Log in using the Admin account.

Admin-only operations include event creation, event updates, event deletion, and adding seats.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login and obtain JWT token |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/events/` | View upcoming events |
| GET | `/api/events/search` | Search and filter events |
| GET | `/api/events/{event_id}` | Get event details |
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

Protected endpoints require a valid JWT Bearer token.

## Running Tests

Run the complete test suite:

```bash
python -m pytest -v
```

## Test Results

Latest verified automated test result:

- **32 tests passed**
- 2 warnings

## Database

The application uses SQLite with SQLAlchemy ORM.

The database file is created automatically when the application initializes.

## My AI Usage

ChatGPT was used as an AI assistant during development to understand requirements, troubleshoot errors, review implementation approaches, and improve code quality.

All suggested changes were reviewed, implemented, and tested as part of the development process.

## License

This project was developed as part of the Incubyte Event Ticket Booking assessment.
