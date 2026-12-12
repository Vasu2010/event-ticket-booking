
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base
from app import models
from app.auth import router as auth_router
from app.events import router as events_router
from app.bookings import (
    router as bookings_router,
    event_booking_router
)


app = FastAPI(
    title="Event Ticket Booking System",
    description="API for managing events and ticket bookings",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(events_router)
app.include_router(bookings_router)
app.include_router(event_booking_router)


@app.get("/")
def home():
    return {
        "message": "Event Ticket Booking API is running!"
    }
