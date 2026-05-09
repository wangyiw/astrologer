from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.base import get_db
from app.core.response import ok
from app.models.request.auth import RegisterRequest, LoginRequest
from app.service.auth import register_user, login_user

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register")
def register(body: RegisterRequest, db: Session = Depends(get_db)):
    user = register_user(db, body.username, body.password)
    return ok(data={
        "id": user.id,
        "username": user.username,
        "token": user.token,
    })


@router.post("/login")
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = login_user(db, body.username, body.password)
    return ok(data={
        "id": user.id,
        "username": user.username,
        "token": user.token,
    })
