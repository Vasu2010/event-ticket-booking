
from datetime import datetime, date, time

from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session

from app.models import Event
from app.schemas import EventCreate
from app.dependencies import get_db, get_admin_user


router = APIRouter(prefix="/api/events", tags=["Events"])


@router.get("/")
def get_all_events(
    search: str = None,
    venue: str = None,
    category: str = None,
    min_price: float = None,
    max_price: float = None,
    start_date: date = None,
    end_date: date = None,
    db: Session = Depends(get_db)
):
    query = db.query(Event).filter(
        Event.date >= datetime.now()
    )

    if search:
        query = query.filter(Event.name.ilike(f"%{search}%"))

    if venue:
        query = query.filter(Event.venue.ilike(f"%{venue}%"))

    if category:
        query = query.filter(Event.category.ilike(f"%{category}%"))

    if min_price is not None:
        query = query.filter(Event.ticket_price >= min_price)

    if max_price is not None:
        query = query.filter(Event.ticket_price <= max_price)

    if start_date:
        query = query.filter(
            Event.date >= datetime.combine(start_date, time.min)
        )

    if end_date:
        query = query.filter(
            Event.date <= datetime.combine(end_date, time.max)
        )

    return query.order_by(Event.date.asc()).all()


@router.get("/search")
def search_events(
    search: str = None,
    venue: str = None,
    category: str = None,
    min_price: float = None,
    max_price: float = None,
    start_date: date = None,
    end_date: date = None,
    db: Session = Depends(get_db)
):
    return get_all_events(
        search=search,
        venue=venue,
        category=category,
        min_price=min_price,
        max_price=max_price,
        start_date=start_date,
        end_date=end_date,
        db=db
    )


@router.post("/", status_code=201)
def create_event(
    event: EventCreate,
    db: Session = Depends(get_db),
    admin=Depends(get_admin_user)
):
    existing_event = db.query(Event).filter(
        Event.code == event.code
    ).first()

    if existing_event:
        raise HTTPException(
            status_code=400,
            detail="Event code already exists"
        )

    new_event = Event(
        code=event.code,
        name=event.name,
        venue=event.venue,
        category=event.category,
        date=event.date,
        ticket_price=event.ticket_price,
        seats_available=event.seats_available
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event


@router.get("/{event_id}")
def get_event_by_id(
    event_id: int,
    db: Session = Depends(get_db)
):
    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    return event


@router.put("/{event_id}")
def update_event(
    event_id: int,
    event_data: EventCreate,
    db: Session = Depends(get_db),
    admin=Depends(get_admin_user)
):
    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    duplicate = db.query(Event).filter(
        Event.code == event_data.code,
        Event.id != event_id
    ).first()

    if duplicate:
        raise HTTPException(
            status_code=400,
            detail="Event code already exists"
        )

    event.code = event_data.code
    event.name = event_data.name
    event.venue = event_data.venue
    event.category = event_data.category
    event.date = event_data.date
    event.ticket_price = event_data.ticket_price
    event.seats_available = event_data.seats_available

    db.commit()
    db.refresh(event)

    return event


@router.delete("/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_admin_user)
):
    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    db.delete(event)
    db.commit()

    return {"message": "Event deleted successfully"}


@router.post("/{event_id}/add-seats")
def add_event_seats(
    event_id: int,
    seats: int = Body(..., embed=True, gt=0),
    db: Session = Depends(get_db),
    admin=Depends(get_admin_user)
):
    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    event.seats_available += seats

    db.commit()
    db.refresh(event)

    return {
        "message": "Seats added successfully",
        "seats_available": event.seats_available
    }
