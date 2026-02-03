def test_signup_login_me(client):
    # signup
    res = client.post("/auth/signup", json={"email": "new1@example.com", "password": "pass12345"})
    assert res.status_code == 201
    token = res.json()["access_token"]
    assert token

    # me
    res = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.json()["email"] == "new1@example.com"

    # login
    res = client.post("/auth/login", json={"email": "new1@example.com", "password": "pass12345"})
    assert res.status_code == 200
    assert "access_token" in res.json()

def test_signup_duplicate_email(client):
    client.post("/auth/signup", json={"email": "dup@example.com", "password": "pass12345"})
    res = client.post("/auth/signup", json={"email": "dup@example.com", "password": "pass12345"})
    assert res.status_code == 400
