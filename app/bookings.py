
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session

from app.models import Booking, Event, User
from app.schemas import BookingCreate
from app.dependencies import get_db, get_current_user


router = APIRouter(prefix="/api/bookings", tags=["Bookings"])

event_booking_router = APIRouter(
    prefix="/api/events",
    tags=["Event Bookings"]
)


def book_event(
    event_id: int,
    tickets: int,
    db: Session,
    current_user: User
):
    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    if tickets < 1:
        raise HTTPException(
            status_code=400,
            detail="Tickets must be greater than zero"
        )

    if event.date <= datetime.now():
        raise HTTPException(
            status_code=400,
            detail="Cannot book tickets for past events"
        )

    if tickets > event.seats_available:
        raise HTTPException(
            status_code=400,
            detail="Not enough seats available"
        )

    total_price = event.ticket_price * tickets

    booking = Booking(
        user_id=current_user.id,
        event_id=event.id,
        tickets=tickets,
        total_price=total_price,
        booking_time=datetime.now(timezone.utc),
        status="confirmed"
    )

    event.seats_available -= tickets

    db.add(booking)
    db.commit()
    db.refresh(booking)

    return booking


@router.post("/", status_code=201)
def create_booking(
    booking: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return book_event(
        booking.event_id,
        booking.tickets,
        db,
        current_user
    )


@event_booking_router.post("/{event_id}/book", status_code=201)
def book_event_by_event_id(
    event_id: int,
    tickets: int = Body(..., embed=True),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return book_event(
        event_id,
        tickets,
        db,
        current_user
    )


@router.get("/")
@router.get("/me")
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Booking).filter(
        Booking.user_id == current_user.id
    ).all()


def cancel_user_booking(
    booking_id: int,
    db: Session,
    current_user: User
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

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    if event.date <= datetime.now():
        raise HTTPException(
            status_code=400,
            detail="Cannot cancel booking after the event has started"
        )

    event.seats_available += booking.tickets
    booking.status = "cancelled"

    db.commit()

    return {"message": "Booking cancelled successfully"}


@router.delete("/{booking_id}")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return cancel_user_booking(
        booking_id,
        db,
        current_user
    )


@router.post("/{booking_id}/cancel")
def cancel_booking_assessment_route(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return cancel_user_booking(
        booking_id,
        db,
        current_user
    )
