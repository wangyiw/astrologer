from pydantic import BaseModel
from typing import Optional


class HuangLiResponse(BaseModel):
    solar_date: str
    lunar_year: str
    lunar_month: str
    lunar_day: str
    ganzhi_year: str
    ganzhi_month: str
    ganzhi_day: str
    zodiac: str
    yi: list[str] = []
    ji: list[str] = []
    chong: str = ""
    jishen: list[str] = []
    xiongshen: list[str] = []
