from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from setting import settings


engine = create_engine(
    settings.DB_URL,
    echo=settings.DB_ECHO,
    pool_size=5,
    max_overflow=10,
    pool_recycle=1800,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    """FastAPI dependency for database sessions."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create all tables on startup."""
    from app.models.entity.divination import DivinationRecord  # noqa
    from app.models.entity.user import User  # noqa
    Base.metadata.create_all(bind=engine)
