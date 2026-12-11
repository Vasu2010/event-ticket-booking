
def test_get_all_events(client):
    response = client.get("/api/events/")

    assert response.status_code == 200
    assert response.json() == []


def test_create_event(client):
    response = client.post(
        "/api/events/",
        json={
            "code": "EVT001",
            "name": "Python Conference",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-01-15T10:00:00",
            "ticket_price": 499.0,
            "seats_available": 100
        }
    )

    assert response.status_code == 201
    assert response.json()["name"] == "Python Conference"
    assert response.json()["seats_available"] == 100


def test_create_event_with_duplicate_code(client):
    event_data = {
        "code": "EVT002",
        "name": "AI Conference",
        "venue": "Ahmedabad",
        "category": "Technology",
        "date": "2027-02-15T10:00:00",
        "ticket_price": 599.0,
        "seats_available": 100
    }

    first_response = client.post("/api/events/", json=event_data)
    second_response = client.post("/api/events/", json=event_data)

    assert first_response.status_code == 201
    assert second_response.status_code == 400
    assert second_response.json()["detail"] == "Event code already exists"


def test_get_event_by_id(client):
    create_response = client.post(
        "/api/events/",
        json={
            "code": "EVT003",
            "name": "AI Workshop",
            "venue": "Gandhinagar",
            "category": "Technology",
            "date": "2027-03-15T10:00:00",
            "ticket_price": 299.0,
            "seats_available": 50
        }
    )

    event_id = create_response.json()["id"]

    response = client.get(f"/api/events/{event_id}")

    assert response.status_code == 200
    assert response.json()["name"] == "AI Workshop"


def test_get_event_by_id_not_found(client):
    response = client.get("/api/events/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Event not found"


def test_search_events_by_name(client):
    events = [
        {
            "code": "EVT004",
            "name": "Python Conference",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-04-15T10:00:00",
            "ticket_price": 499.0,
            "seats_available": 100
        },
        {
            "code": "EVT005",
            "name": "Java Workshop",
            "venue": "Gandhinagar",
            "category": "Technology",
            "date": "2027-05-15T10:00:00",
            "ticket_price": 399.0,
            "seats_available": 50
        }
    ]

    for event in events:
        client.post("/api/events/", json=event)

    response = client.get("/api/events/?search=Python")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Python Conference"


def test_search_events_by_venue(client):
    events = [
        {
            "code": "EVT006",
            "name": "Python Conference",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-06-15T10:00:00",
            "ticket_price": 499.0,
            "seats_available": 100
        },
        {
            "code": "EVT007",
            "name": "AI Workshop",
            "venue": "Gandhinagar",
            "category": "Technology",
            "date": "2027-07-15T10:00:00",
            "ticket_price": 399.0,
            "seats_available": 50
        }
    ]

    for event in events:
        client.post("/api/events/", json=event)

    response = client.get("/api/events/?venue=Ahmedabad")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["venue"] == "Ahmedabad"


def test_search_events_by_category(client):
    events = [
        {
            "code": "EVT008",
            "name": "Python Conference",
            "venue": "Ahmedabad",
            "category": "Technology",
            "date": "2027-08-15T10:00:00",
            "ticket_price": 499.0,
            "seats_available": 100
        },
        {
            "code": "EVT009",
            "name": "Music Festival",
            "venue": "Gandhinagar",
            "category": "Music",
            "date": "2027-09-15T10:00:00",
            "ticket_price": 799.0,
            "seats_available": 200
        }
    ]

    for event in events:
        client.post("/api/events/", json=event)

    response = client.get("/api/events/?category=Music")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["category"] == "Music"


def test_filter_events_by_minimum_price(client):
    events = [
        {
            "code": "EVT010",
            "name": "Budget Concert",
            "venue": "Ahmedabad",
            "category": "Music",
            "date": "2027-10-15T10:00:00",
            "ticket_price": 200.0,
            "seats_available": 100
        },
        {
            "code": "EVT011",
            "name": "Premium Concert",
            "venue": "Gandhinagar",
            "category": "Music",
            "date": "2027-11-15T10:00:00",
            "ticket_price": 1000.0,
            "seats_available": 100
        }
    ]

    for event in events:
        client.post("/api/events/", json=event)

    response = client.get("/api/events/?min_price=500")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Premium Concert"


def test_filter_events_by_maximum_price(client):
    events = [
        {
            "code": "EVT012",
            "name": "Budget Concert",
            "venue": "Ahmedabad",
            "category": "Music",
            "date": "2027-12-15T10:00:00",
            "ticket_price": 200.0,
            "seats_available": 100
        },
        {
            "code": "EVT013",
            "name": "Premium Concert",
            "venue": "Gandhinagar",
            "category": "Music",
            "date": "2028-01-15T10:00:00",
            "ticket_price": 1000.0,
            "seats_available": 100
        }
    ]

    for event in events:
        client.post("/api/events/", json=event)

    response = client.get("/api/events/?max_price=500")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Budget Concert"


def test_filter_events_by_price_range(client):
    events = [
        {
            "code": "EVT014",
            "name": "Cheap Event",
            "venue": "Ahmedabad",
            "category": "Music",
            "date": "2028-02-15T10:00:00",
            "ticket_price": 200.0,
            "seats_available": 100
        },
        {
            "code": "EVT015",
            "name": "Mid Range Event",
            "venue": "Ahmedabad",
            "category": "Music",
            "date": "2028-03-15T10:00:00",
            "ticket_price": 500.0,
            "seats_available": 100
        },
        {
            "code": "EVT016",
            "name": "Expensive Event",
            "venue": "Ahmedabad",
            "category": "Music",
            "date": "2028-04-15T10:00:00",
            "ticket_price": 1000.0,
            "seats_available": 100
        }
    ]

    for event in events:
        client.post("/api/events/", json=event)

    response = client.get(
        "/api/events/?min_price=300&max_price=700"
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Mid Range Event"


def test_get_events_when_no_events_exist(client):
    response = client.get("/api/events/")

    assert response.status_code == 200
    assert response.json() == []


def test_create_event_with_negative_ticket_price(client):
    event = {
        "code": "EVT018",
        "name": "Invalid Event",
        "venue": "Ahmedabad",
        "category": "Technology",
        "date": "2028-06-15T10:00:00",
        "ticket_price": -100.0,
        "seats_available": 100
    }

    response = client.post("/api/events/", json=event)

    assert response.status_code == 422
