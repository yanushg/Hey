def test_save_user_preferences_rejects_more_than_5_values(client):
    payload = {
        "user_id": 1,
        "min_age": 28,
        "max_age": 40,
        "strictness": "balanced",
        "top_value_keys": ["kindness", "family_minded", "healthy_lifestyle", "a", "b", "c"],
        "answers": [],
    }

    res = client.post("/user/preferences", json=payload)
    assert res.status_code == 400
