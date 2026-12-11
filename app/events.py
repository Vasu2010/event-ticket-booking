
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models import Event
from app.schemas import EventCreate
from app.dependencies import get_db

router = APIRouter(prefix="/api/events", tags=["Events"])


@router.get("/")
def get_all_events(
    search: str = None,
    venue: str = None,
    category: str = None,
    min_price: float = None,
    max_price: float = None,
    db: Session = Depends(get_db)
):
    query = db.query(Event)

    if search:
        query = query.filter(
            Event.name.ilike(f"%{search}%")
        )

    if venue:
        query = query.filter(
            Event.venue.ilike(f"%{venue}%")
        )

    if category:
        query = query.filter(
            Event.category.ilike(f"%{category}%")
        )

    if min_price is not None:
        query = query.filter(
            Event.ticket_price >= min_price
        )

    if max_price is not None:
        query = query.filter(
            Event.ticket_price <= max_price
        )

    return query.all()


@router.post("/", status_code=201)
def create_event(event: EventCreate, db: Session = Depends(get_db)):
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
def get_event_by_id(event_id: int, db: Session = Depends(get_db)):
    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    return event
