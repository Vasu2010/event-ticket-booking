from datetime import datetime
from pydantic import BaseModel, EmailStr, ConfigDict, Field


class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr

    model_config = ConfigDict(from_attributes=True)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class EventCreate(BaseModel):
    code: str
    name: str
    venue: str
    category: str
    date: datetime
    ticket_price: float = Field(gt=0)
    seats_available: int = Field(ge=0)


class BookingCreate(BaseModel):
    event_id: int
    tickets: int