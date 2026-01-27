import hashlib
import uuid
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.core.config import settings
from app.core.db import get_db, Base
from app.models.values import Value
from app.models.preferences import PreferenceQuestion, PreferenceOption

# Use the SAME DATABASE_URL as your app (simple V1).
# Later we can isolate to a dedicated TEST DB.
engine = create_engine(settings.DATABASE_URL)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="session", autouse=True)
def ensure_tables_exist():
    """
    If you're relying on Alembic in dev, you can remove this.
    But for safety in V1 tests, we ensure metadata exists.
    """
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture()
def db_session():
    db = TestingSessionLocal()
    try:
        yield db
        db.commit()
    finally:
        db.close()


@pytest.fixture()
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture(autouse=True)
def seed_minimal_data(db_session):
    """
    Ensures:
    - user id=1 exists
    - 3 values exist
    - 2 preference questions with options exist
    Idempotent: safe to run every test.
    """
    # ---- user id=1 ----
    # Insert directly because it's fastest and avoids auth flow in tests.
    # If you have a Users ORM model, we can switch to that.
    password_hash = hashlib.sha256("devpass123".encode("utf-8")).hexdigest()
    db_session.execute(text(
        """
        INSERT INTO users (id, email, password_hash)
        VALUES (1, 'dev1@example.com', :phash)
        ON CONFLICT (id) DO UPDATE
          SET email = EXCLUDED.email,
              password_hash = EXCLUDED.password_hash
        """),
        {"phash": password_hash},
    )

    # ---- values ----
    needed_values = [
        ("kindness", "Kindness"),
        ("family_minded", "Family-minded"),
        ("healthy_lifestyle", "Healthy lifestyle"),
    ]
    for slug, label in needed_values:
        exists = db_session.query(Value).filter(Value.slug == slug).first()
        if not exists:
            db_session.add(Value(id=uuid.uuid4(), slug=slug, label=label, description=None, is_active=True))
    db_session.flush()

    # ---- preference questions + options (single choice) ----
    def upsert_question_with_options(key: str, label: str, options: list[tuple[str, str]], sort_order: int):
        q = db_session.query(PreferenceQuestion).filter(PreferenceQuestion.key == key).first()
        if not q:
            q = PreferenceQuestion(
                id=uuid.uuid4(),
                key=key,
                label=label,
                description=None,
                answer_type="single",
                is_required=True,
                is_active=True,
                sort_order=sort_order,
            )
            db_session.add(q)
            db_session.flush()

        # ensure options
        existing_vals = {o.value for o in q.options}
        for idx, (val, lab) in enumerate(options, start=1):
            if val not in existing_vals:
                db_session.add(
                    PreferenceOption(
                        id=uuid.uuid4(),
                        question_id=q.id,
                        value=val,
                        label=lab,
                        sort_order=idx,
                    )
                )

    upsert_question_with_options(
        "relationship_intent",
        "What are you looking for?",
        [("serious", "Serious relationship"), ("dating", "Dating"), ("open", "Open / not sure")],
        10,
    )
    upsert_question_with_options(
        "smoking",
        "Smoking",
        [("no", "No"), ("sometimes", "Sometimes"), ("yes", "Yes")],
        20,
    )
