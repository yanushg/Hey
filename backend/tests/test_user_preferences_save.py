from sqlalchemy import text

def test_save_user_preferences_ok(client,db_session):
    payload = {
        "user_id": 1,
        "min_age": 28,
        "max_age": 40,
        "strictness": "balanced",
        "top_value_keys": ["kindness", "family_minded", "healthy_lifestyle"],
        "answers": [
            {"question_key": "relationship_intent", "option_id": "serious"},
            {"question_key": "smoking", "option_id": "no"},
        ],
    }

    res = client.post("/user/preferences", json=payload)
    assert res.status_code == 200
    assert res.json() == {"ok": True}


    rows = db_session.execute(
        text("""
        SELECT uv.rank, v.slug
        FROM user_values uv
        JOIN values v ON v.id = uv.value_id
        WHERE uv.user_id = :uid
        ORDER BY uv.rank
        """),
        {"uid": 1},
    ).all()

    assert rows == [
        (1, "kindness"),
        (2, "family_minded"),
        (3, "healthy_lifestyle"),
    ]


def test_save_user_preferences_answers_written(client, db_session):
    payload = {
        "user_id": 1,
        "min_age": 28,
        "max_age": 40,
        "strictness": "balanced",
        "top_value_keys": ["kindness"],
        "answers": [
            {"question_key": "relationship_intent", "option_id": "serious"},
            {"question_key": "smoking", "option_id": "no"},
        ],
    }

    res = client.post("/user/preferences", json=payload)
    assert res.status_code == 200

    # Verify answers exist and match the option "value" we sent
    rows = db_session.execute(
        text("""
        SELECT pq.key as question_key, po.value as chosen_value
        FROM user_preference_answers a
        JOIN preference_questions pq ON pq.id = a.question_id
        JOIN preference_options po ON po.id = a.option_id
        WHERE a.user_id = :uid
          AND pq.key IN ('relationship_intent', 'smoking')
        ORDER BY pq.key
        """),
        {"uid": 1},
    ).all()

    assert rows == [
        ("relationship_intent", "serious"),
        ("smoking", "no"),
    ]
