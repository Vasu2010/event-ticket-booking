# Event Ticket Booking System

A full-stack Event Ticket Booking System developed using **Python, FastAPI, SQLAlchemy, SQLite, and React** as part of the Incubyte assessment.

Users can register, explore upcoming events, search and filter events, book tickets, view their bookings, and cancel eligible bookings. Administrators can manage events and available seats.

## Features

### Authentication and Authorization
- User registration and login.
- Password hashing.
- JWT-based authentication.
- Role-based access control for Admin and Normal Users.
- Protected API endpoints.

### Event Management
- Create, view, update, and delete events.
- View upcoming events.
- Search events by name.
- Filter events by venue, category, date range, and ticket price.
- Add additional seats to existing events.
- Prevent duplicate event codes.
- Restrict event management operations to administrators.

### Ticket Booking
- Book tickets for available events.
- Validate ticket quantity and seat availability.
- Prevent bookings for past events.
- Calculate and store total booking price.
- Store booking date and status.
- View personal bookings.
- Cancel eligible bookings before the event starts.
- Restore available seats after cancellation.
- Prevent duplicate cancellations.
- Restrict users from accessing other users' bookings.

### Frontend
- User registration and login.
- Explore upcoming events.
- Search and advanced filtering.
- Ticket booking interface.
- My Bookings page.
- Booking cancellation.
- Admin dashboard for event management.

## Technology Stack

| Area | Technologies |
|---|---|
| Backend | Python 3.10, FastAPI |
| ORM | SQLAlchemy |
| Database | SQLite |
| Validation | Pydantic |
| Authentication | JWT, Passlib |
| Frontend | React, JavaScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Testing | Pytest, HTTPX |
| Development Tools | VS Code, Git, GitHub |

## Project Structure

```text
event-ticket-booking/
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
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── tests/
├── prompts/
├── screenshots/
├── .gitignore
├── requirements.txt
└── README.md
```

## Installation and Setup

### Prerequisites
- Python 3.10 or later.
- Node.js and npm.
- Git.

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd event-ticket-booking
```

### 2. Create a Python Virtual Environment

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install Backend Dependencies

```bash
python -m pip install -r requirements.txt
```

### 4. Start the Backend

From the project root:

```bash
uvicorn app.main:app --reload
```

Backend: http://127.0.0.1:8000

Swagger API documentation: http://127.0.0.1:8000/docs

### 5. Start the Frontend

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL displayed in the terminal, usually:

http://localhost:5173

## Admin Setup

1. Register a normal user account.
2. Activate the Python virtual environment.
3. From the project root, run:

```bash
python -m app.create_admin
```

4. Follow the terminal instructions to promote the registered account to Admin.
5. Log in using the Admin account.

Admin-only operations include event creation, updating, deletion, and adding available seats.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login and obtain JWT |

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
| POST | `/api/events/{event_id}/book` | Book event tickets |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings/` | Create a booking |
| GET | `/api/bookings/` | Retrieve bookings |
| GET | `/api/bookings/me` | Retrieve personal bookings |
| DELETE | `/api/bookings/{booking_id}` | Cancel a booking |
| POST | `/api/bookings/{booking_id}/cancel` | Cancel a booking |

Protected endpoints require a valid JWT Bearer token.

## Running Tests

Activate the virtual environment and run:

```bash
python -m pytest -v
```

### Test Results

Latest verified automated test result:

**32 tests passed.**

The test suite covers authentication, event management, booking operations, and validation scenarios.

## Frontend Production Build

From the frontend directory:

```bash
npm run build
```

The production build is generated in `frontend/dist/`.

## Database

The application uses SQLite with SQLAlchemy ORM.

The database is initialized by the application. The database file is created automatically when the application initializes, according to the configured database path.

## Screenshots

The following screenshots demonstrate the application's main workflows.

### Login
![Login](screenshots/login.png)

### Explore Events
![Explore Events](screenshots/explore-events.png)

### Search and Filters
![Search and Filters](screenshots/search-filter.png)

### Ticket Booking
![Booking](screenshots/booking.png)

### My Bookings
![My Bookings](screenshots/my-booking.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Event Management
![Event Management](screenshots/event-management.png)

## My AI Usage

ChatGPT was used as an AI assistant throughout the development process.

AI assistance included:
- Understanding and breaking down assessment requirements.
- Learning FastAPI, SQLAlchemy, React, and JWT authentication concepts.
- Troubleshooting backend and frontend errors.
- Reviewing implementation approaches.
- Understanding automated testing and debugging failures.
- Improving project documentation.

AI-assisted suggestions were reviewed, implemented, and tested during development.

The `prompts/prompts.json` file contains a collection of development prompts. It is not a substitute for the complete, unedited AI conversation history required by the assessment. The original conversation exports must also be included in the final submission.

## License

This project was developed as part of the Incubyte Event Ticket Booking assessment.
