
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models import Booking, Event, User
from app.schemas import BookingCreate
from app.dependencies import get_db, get_current_user


router = APIRouter(prefix="/api/bookings", tags=["Bookings"])


@router.post("/", status_code=201)
def create_booking(
    booking: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    event = db.query(Event).filter(
        Event.id == booking.event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    if booking.tickets <= 0:
        raise HTTPException(
            status_code=400,
            detail="Tickets must be greater than zero"
        )

    if event.seats_available < booking.tickets:
        raise HTTPException(
            status_code=400,
            detail="Not enough seats available"
        )

    total_price = event.ticket_price * booking.tickets

    new_booking = Booking(
        user_id=current_user.id,
        event_id=event.id,
        tickets=booking.tickets,
        total_price=total_price,
        booking_time=datetime.now(timezone.utc),
        status="confirmed"
    )

    event.seats_available -= booking.tickets

    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    return new_booking


@router.get("/")
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    bookings = db.query(Booking).filter(
        Booking.user_id == current_user.id
    ).all()

    return bookings


@router.delete("/{booking_id}")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id,
        Booking.user_id == current_user.id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    if booking.status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Booking already cancelled"
        )

    event = db.query(Event).filter(
        Event.id == booking.event_id
    ).first()

    if event:
        event.seats_available += booking.tickets

    booking.status = "cancelled"

    db.commit()

    return {"message": "Booking cancelled successfully"}
