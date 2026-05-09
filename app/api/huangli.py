from fastapi import APIRouter

from app.core.response import ok
from app.service.huangli import get_huangli

router = APIRouter(tags=["huangli"])


@router.get("/huangli/today")
async def huangli_today():
    data = get_huangli()
    return ok(data=data)


@router.get("/huangli")
async def huangli_by_date(date: str = ""):
    data = get_huangli(date if date else None)
    return ok(data=data)
