def test_register_user(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "vasu@example.com",
            "password": "StrongPass123"
        }
    )

    assert response.status_code == 201
    assert response.json()["name"] == "Vasu"
    assert response.json()["email"] == "vasu@example.com"
    assert "password" not in response.json()


def test_login_user(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Vasu",
            "email": "login@example.com",
            "password": "StrongPass123"
        }
    )

    response = client.post(
        "/api/auth/login",
        json={
            "email": "login@example.com",
            "password": "StrongPass123"
        }
    )

    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"