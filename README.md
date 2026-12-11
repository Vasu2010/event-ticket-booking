# Event Ticket Booking System

A backend REST API built using Python, FastAPI, and SQLAlchemy for managing events and ticket bookings.

## Features

- User registration and login
- Password hashing
- JWT-based authentication
- Create and view events
- Search events by name
- Filter events by venue and category
- Filter events by ticket price
- Book event tickets
- Check available seats
- View personal bookings
- Cancel bookings and restore available seats
- Input validation and error handling

## Tech Stack

- Python
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- JWT Authentication
- Pytest
- Git

## Project Structure

```text
event-ticket-booking/
│
├── app/
│   ├── auth.py
│   ├── bookings.py
│   ├── database.py
│   ├── dependencies.py
│   ├── events.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   └── security.py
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

## Installation

Clone the repository:

```bash
git clone <your-repository-url>
cd event-ticket-booking
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

## Run the Application

```bash
uvicorn app.main:app --reload
```

The API will be available at:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API health check |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login |
| GET | `/api/events/` | View and filter events |
| POST | `/api/events/` | Create an event |
| GET | `/api/events/{event_id}` | Get event details |
| POST | `/api/bookings/` | Create a booking |
| GET | `/api/bookings/` | View personal bookings |
| DELETE | `/api/bookings/{booking_id}` | Cancel a booking |

Booking endpoints require authentication.

## Running Tests

Run all tests:

```bash
python -m pytest -v
```

## Test Results

Current verified result:

- 32 tests passed
- 2 warnings

## My AI Usage

I used ChatGPT as an AI assistant during development to help understand requirements, troubleshoot errors, improve code quality, and review implementation.

I reviewed and tested the generated suggestions, made changes, and verified the application using automated tests.

## Database

The project uses SQLite with SQLAlchemy ORM. The database tables are created automatically when the application starts.

## License

This project was developed as part of an assessment.