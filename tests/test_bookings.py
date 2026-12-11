
def test_create_booking(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "booking@example.com",
            "password": "StrongPass123"
        }
    )

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "booking@example.com",
            "password": "StrongPass123"
        }
    )

    token = login_response.json()["access_token"]

    event_response = client.post(
        "/api/events/",
        json={
            "code": "EVT001",
            "name": "Python Conference",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-01-15T10:00:00",
            "ticket_price": 500,
            "seats_available": 100
        }
    )

    event_id = event_response.json()["id"]

    response = client.post(
        "/api/bookings/",
        json={
            "event_id": event_id,
            "tickets": 2
        },
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 201
    assert response.json()["tickets"] == 2
    assert response.json()["total_price"] == 1000


def test_booking_more_tickets_than_available_seats(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "seats@example.com",
            "password": "StrongPass123"
        }
    )

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "seats@example.com",
            "password": "StrongPass123"
        }
    )

    token = login_response.json()["access_token"]

    event_response = client.post(
        "/api/events/",
        json={
            "code": "EVT002",
            "name": "AI Conference",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-02-15T10:00:00",
            "ticket_price": 500,
            "seats_available": 2
        }
    )

    event_id = event_response.json()["id"]

    response = client.post(
        "/api/bookings/",
        json={
            "event_id": event_id,
            "tickets": 3
        },
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Not enough seats available"


def test_booking_reduces_available_seats(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "reduce@example.com",
            "password": "StrongPass123"
        }
    )

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "reduce@example.com",
            "password": "StrongPass123"
        }
    )

    token = login_response.json()["access_token"]

    event_response = client.post(
        "/api/events/",
        json={
            "code": "EVT003",
            "name": "Python Workshop",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-03-15T10:00:00",
            "ticket_price": 500,
            "seats_available": 10
        }
    )

    event_id = event_response.json()["id"]

    client.post(
        "/api/bookings/",
        json={
            "event_id": event_id,
            "tickets": 3
        },
        headers={"Authorization": f"Bearer {token}"}
    )

    updated_event = client.get(
        f"/api/events/{event_id}"
    )

    assert updated_event.status_code == 200
    assert updated_event.json()["seats_available"] == 7


def test_booking_with_zero_tickets(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "zero@example.com",
            "password": "StrongPass123"
        }
    )

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "zero@example.com",
            "password": "StrongPass123"
        }
    )

    token = login_response.json()["access_token"]

    event_response = client.post(
        "/api/events/",
        json={
            "code": "EVT004",
            "name": "AI Workshop",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-04-15T10:00:00",
            "ticket_price": 500,
            "seats_available": 10
        }
    )

    event_id = event_response.json()["id"]

    response = client.post(
        "/api/bookings/",
        json={
            "event_id": event_id,
            "tickets": 0
        },
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Tickets must be greater than zero"


def test_booking_for_nonexistent_event(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "missing@example.com",
            "password": "StrongPass123"
        }
    )

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "missing@example.com",
            "password": "StrongPass123"
        }
    )

    token = login_response.json()["access_token"]

    response = client.post(
        "/api/bookings/",
        json={
            "event_id": 9999,
            "tickets": 2
        },
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Event not found"
def test_booking_without_authentication(client):
    response = client.post(
        "/api/bookings/",
        json={
            "event_id": 1,
            "tickets": 2
        }
    )

    assert response.status_code == 401
def test_booking_with_negative_tickets(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "negative@example.com",
            "password": "StrongPass123"
        }
    )

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "negative@example.com",
            "password": "StrongPass123"
        }
    )

    token = login_response.json()["access_token"]

    event_response = client.post(
        "/api/events/",
        json={
            "code": "EVT005",
            "name": "Tech Event",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-05-15T10:00:00",
            "ticket_price": 500,
            "seats_available": 10
        }
    )

    event_id = event_response.json()["id"]

    response = client.post(
        "/api/bookings/",
        json={
            "event_id": event_id,
            "tickets": -2
        },
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Tickets must be greater than zero"
def test_get_my_bookings(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "history@example.com",
            "password": "StrongPass123"
        }
    )

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "history@example.com",
            "password": "StrongPass123"
        }
    )

    token = login_response.json()["access_token"]

    event_response = client.post(
        "/api/events/",
        json={
            "code": "EVT006",
            "name": "Python Seminar",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-06-15T10:00:00",
            "ticket_price": 500,
            "seats_available": 20
        }
    )

    event_id = event_response.json()["id"]

    client.post(
        "/api/bookings/",
        json={
            "event_id": event_id,
            "tickets": 2
        },
        headers={"Authorization": f"Bearer {token}"}
    )

    response = client.get(
        "/api/bookings/",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["tickets"] == 2
    assert response.json()[0]["total_price"] == 1000

def test_get_my_bookings_without_authentication(client):
    response = client.get("/api/bookings/")

    assert response.status_code == 401

def test_user_cannot_see_other_users_bookings(client):
    user1 = client.post(
        "/api/auth/register",
        json={
            "name": "User One",
            "email": "user1@example.com",
            "password": "StrongPass123"
        }
    )

    user2 = client.post(
        "/api/auth/register",
        json={
            "name": "User Two",
            "email": "user2@example.com",
            "password": "StrongPass123"
        }
    )

    login1 = client.post(
        "/api/auth/login",
        json={
            "email": "user1@example.com",
            "password": "StrongPass123"
        }
    )

    login2 = client.post(
        "/api/auth/login",
        json={
            "email": "user2@example.com",
            "password": "StrongPass123"
        }
    )

    token1 = login1.json()["access_token"]
    token2 = login2.json()["access_token"]

    event_response = client.post(
        "/api/events/",
        json={
            "code": "EVT007",
            "name": "AI Workshop",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-07-15T10:00:00",
            "ticket_price": 500,
            "seats_available": 20
        }
    )

    event_id = event_response.json()["id"]

    client.post(
        "/api/bookings/",
        json={"event_id": event_id, "tickets": 2},
        headers={"Authorization": f"Bearer {token1}"}
    )

    response = client.get(
        "/api/bookings/",
        headers={"Authorization": f"Bearer {token2}"}
    )

    assert response.status_code == 200
    assert response.json() == []

def test_cancel_booking(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "cancel@example.com",
            "password": "StrongPass123"
        }
    )

    login_response = client.post(
        "/api/auth/login",
        json={
            "email": "cancel@example.com",
            "password": "StrongPass123"
        }
    )

    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    event_response = client.post(
        "/api/events/",
        json={
            "code": "EVT008",
            "name": "Python Conference",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-08-15T10:00:00",
            "ticket_price": 500,
            "seats_available": 20
        }
    )

    event_id = event_response.json()["id"]

    booking_response = client.post(
        "/api/bookings/",
        json={"event_id": event_id, "tickets": 2},
        headers=headers
    )

    booking_id = booking_response.json()["id"]

    response = client.delete(
        f"/api/bookings/{booking_id}",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Booking cancelled successfully"
def test_cancel_booking_restores_available_seats(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "restore@example.com",
            "password": "StrongPass123"
        }
    )

    login = client.post(
        "/api/auth/login",
        json={
            "email": "restore@example.com",
            "password": "StrongPass123"
        }
    )

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    event = client.post(
        "/api/events/",
        json={
            "code": "EVT009",
            "name": "Python Meetup",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-09-15T10:00:00",
            "ticket_price": 500,
            "seats_available": 10
        }
    ).json()

    booking = client.post(
        "/api/bookings/",
        json={"event_id": event["id"], "tickets": 3},
        headers=headers
    ).json()

    client.delete(
        f"/api/bookings/{booking['id']}",
        headers=headers
    )

    response = client.get(f"/api/events/{event['id']}")

    assert response.status_code == 200
    assert response.json()["seats_available"] == 10

def test_user_cannot_cancel_other_users_booking(client):
    for name, email in [
        ("User One", "owner@example.com"),
        ("User Two", "other@example.com")
    ]:
        client.post(
            "/api/auth/register",
            json={
                "name": name,
                "email": email,
                "password": "StrongPass123"
            }
        )

    owner_login = client.post(
        "/api/auth/login",
        json={
            "email": "owner@example.com",
            "password": "StrongPass123"
        }
    )

    other_login = client.post(
        "/api/auth/login",
        json={
            "email": "other@example.com",
            "password": "StrongPass123"
        }
    )

    owner_token = owner_login.json()["access_token"]
    other_token = other_login.json()["access_token"]

    event = client.post(
        "/api/events/",
        json={
            "code": "EVT010",
            "name": "AI Conference",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-10-15T10:00:00",
            "ticket_price": 500,
            "seats_available": 10
        }
    ).json()

    booking = client.post(
        "/api/bookings/",
        json={"event_id": event["id"], "tickets": 2},
        headers={"Authorization": f"Bearer {owner_token}"}
    ).json()

    response = client.delete(
        f"/api/bookings/{booking['id']}",
        headers={"Authorization": f"Bearer {other_token}"}
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Booking not found"
def test_cancel_booking_twice(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "twice@example.com",
            "password": "StrongPass123"
        }
    )

    login = client.post(
        "/api/auth/login",
        json={
            "email": "twice@example.com",
            "password": "StrongPass123"
        }
    )

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    event = client.post(
        "/api/events/",
        json={
            "code": "EVT011",
            "name": "Python Event",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-11-15T10:00:00",
            "ticket_price": 500,
            "seats_available": 10
        }
    ).json()

    booking = client.post(
        "/api/bookings/",
        json={"event_id": event["id"], "tickets": 2},
        headers=headers
    ).json()

    booking_id = booking["id"]

    first_response = client.delete(
        f"/api/bookings/{booking_id}",
        headers=headers
    )

    second_response = client.delete(
        f"/api/bookings/{booking_id}",
        headers=headers
    )

    assert first_response.status_code == 200
    assert second_response.status_code == 400
    assert second_response.json()["detail"] == "Booking already cancelled"

def test_cancelled_booking_status(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "status@example.com",
            "password": "StrongPass123"
        }
    )

    login = client.post(
        "/api/auth/login",
        json={
            "email": "status@example.com",
            "password": "StrongPass123"
        }
    )

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    event = client.post(
        "/api/events/",
        json={
            "code": "EVT012",
            "name": "AI Meetup",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-12-15T10:00:00",
            "ticket_price": 500,
            "seats_available": 10
        }
    ).json()

    booking = client.post(
        "/api/bookings/",
        json={"event_id": event["id"], "tickets": 2},
        headers=headers
    ).json()

    client.delete(
        f"/api/bookings/{booking['id']}",
        headers=headers
    )

    response = client.get(
        "/api/bookings/",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()[0]["status"] == "cancelled"

def test_cancelled_booking_does_not_reduce_seats_again(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "seats@example.com",
            "password": "StrongPass123"
        }
    )

    login = client.post(
        "/api/auth/login",
        json={
            "email": "seats@example.com",
            "password": "StrongPass123"
        }
    )

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    event = client.post(
        "/api/events/",
        json={
            "code": "EVT013",
            "name": "Python Meetup",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-12-20T10:00:00",
            "ticket_price": 500,
            "seats_available": 10
        }
    ).json()

    booking = client.post(
        "/api/bookings/",
        json={"event_id": event["id"], "tickets": 3},
        headers=headers
    ).json()

    client.delete(
        f"/api/bookings/{booking['id']}",
        headers=headers
    )

    response = client.get(f"/api/events/{event['id']}")

    assert response.status_code == 200
    assert response.json()["seats_available"] == 10