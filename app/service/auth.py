import uuid
import bcrypt
from sqlalchemy.orm import Session

from app.models.entity.user import User
from app.core.exceptions import CommonException, ParamException


def _hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def _verify_password(password: str, hash_val: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hash_val.encode("utf-8"))


def register_user(db: Session, username: str, password: str) -> User:
    existing = db.query(User).filter(User.username == username).first()
    if existing:
        raise ParamException("该用户名已被注册")

    user = User(
        username=username,
        password_hash=_hash_password(password),
        token=str(uuid.uuid4()),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def login_user(db: Session, username: str, password: str) -> User:
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise CommonException("用户名或密码错误")
    if not _verify_password(password, user.password_hash):
        raise CommonException("用户名或密码错误")

    # Refresh token on each login
    user.token = str(uuid.uuid4())
    db.commit()
    db.refresh(user)
    return user


def get_user_by_token(db: Session, token: str) -> User | None:
    return db.query(User).filter(User.token == token).first()
