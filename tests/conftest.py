
import pytest

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from fastapi.testclient import TestClient

from app.main import app
from app.database import Base
from app.dependencies import get_db, get_admin_user
from app.models import User


@pytest.fixture
def client():
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool
    )

    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=test_engine
    )

    Base.metadata.create_all(bind=test_engine)

    db = TestingSessionLocal()

    test_admin = User(
        name="Test Admin",
        email="admin@test.com",
        password="test-password",
        role="admin"
    )

    db.add(test_admin)
    db.commit()
    db.refresh(test_admin)

    def override_get_db():
        test_db = TestingSessionLocal()
        try:
            yield test_db
        finally:
            test_db.close()

    def override_get_admin_user():
        return test_admin

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_admin_user] = override_get_admin_user

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    db.close()

    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()
