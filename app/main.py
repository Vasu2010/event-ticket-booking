
from fastapi import FastAPI

from app.database import engine, Base
from app import models
from app.auth import router as auth_router
from app.events import router as events_router
from app.bookings import router as bookings_router

app = FastAPI(
    title="Event Ticket Booking System",
    description="API for managing events and ticket bookings",
    version="1.0.0"
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(events_router)
app.include_router(bookings_router)


@app.get("/")
def home():
    return {"message": "Event Ticket Booking API is running!"}
