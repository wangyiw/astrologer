from fastapi import Request, HTTPException
from sqlalchemy.orm import Session

from app.db.base import SessionLocal
from app.service.auth import get_user_by_token


async def get_current_user(request: Request) -> dict:
    auth_header = request.headers.get("Authorization", "")
    token = ""
    if auth_header.startswith("Bearer "):
        token = auth_header[7:]

    if not token:
        raise HTTPException(status_code=401, detail="未登录，请先登录")

    db: Session = SessionLocal()
    try:
        user = get_user_by_token(db, token)
        if not user:
            raise HTTPException(status_code=401, detail="登录已过期，请重新登录")
        return {"id": user.id, "username": user.username}
    finally:
        db.close()
