from datetime import date, datetime
from typing import Optional
from lunar_python import Lunar, Solar

# Day stem → element mapping (十天干对应的五行)
_TIAN_GAN_ELEMENT: dict[str, str] = {
    "甲": "木", "乙": "木",
    "丙": "火", "丁": "火",
    "戊": "土", "己": "土",
    "庚": "金", "辛": "金",
    "壬": "水", "癸": "水",
}

# Element → lucky colors
_ELEMENT_COLORS: dict[str, list[str]] = {
    "木": ["绿色", "青色", "翠绿"],
    "火": ["红色", "橙色", "紫色"],
    "土": ["黄色", "棕色", "米色"],
    "金": ["白色", "银色", "金色"],
    "水": ["黑色", "蓝色", "深灰"],
}

# Element → suggested fabrics/materials
_ELEMENT_FABRICS: dict[str, str] = {
    "木": "棉麻、丝绸等天然透气材质",
    "火": "轻薄的雪纺、蕾丝，搭配亮片或刺绣点缀",
    "土": "针织、羊毛、麂皮等温暖质感的面料",
    "金": "缎面、真丝、金属感面料，线条利落的剪裁",
    "水": "垂感好的天丝、莫代尔，流动感强的廓形",
}

# Element → practical tips
def _get_day_tips(element: str) -> list[str]:
    """Return a fresh copy of tips for the given element."""
    tips_map = {
        "木": [
            "今日宜早起活动筋骨，舒展肝气",
            "适合整理书桌、规划新计划",
            "喝一杯柠檬蜂蜜水，唤醒身心",
        ],
        "火": [
            "保持心态平和，避免与人争执",
            "适合社交活动，但注意言辞分寸",
            "午后小憩15分钟，补充精力",
        ],
        "土": [
            "宜处理财务、整理账单",
            "适合在家做饭，享受居家时光",
            "种一盆绿植，给生活增添生机",
        ],
        "金": [
            "适合做出决策，果断行动",
            "清理手机/电脑无用文件，断舍离",
            "深呼吸练习，排除杂念",
        ],
        "水": [
            "多喝水，补充身体水分",
            "适合阅读、写作、冥想等安静活动",
            "听轻音乐放松心情，提升灵感",
        ],
    }
    return list(tips_map.get(element, []))


def _get_day_element(lunar: Lunar) -> str:
    """Get the Five Elements element of the day from its Heavenly Stem."""
    ganzhi = lunar.getDayInGanZhi() or ""
    if ganzhi and ganzhi[0] in _TIAN_GAN_ELEMENT:
        return _TIAN_GAN_ELEMENT[ganzhi[0]]
    return "土"


def _generate_dressing_advice(lunar: Lunar) -> dict:
    """Generate dressing advice based on the day's element and season."""
    element = _get_day_element(lunar)
    colors = _ELEMENT_COLORS.get(element, ["白色"])
    fabric = _ELEMENT_FABRICS.get(element, "")
    ganzhi = lunar.getDayInGanZhi()

    return {
        "day_element": element,
        "ganzhi": ganzhi,
        "main_color": colors[0],
        "color_palette": colors,
        "fabric_suggestion": fabric,
        "summary": f"今日日柱{ganzhi}，五行属{element}。建议以{colors[0]}为主色调，{fabric}。",
    }


def _generate_tips(lunar: Lunar) -> list[str]:
    """Generate practical daily tips."""
    element = _get_day_element(lunar)
    tips = _get_day_tips(element)

    # Add solar term specific tip
    jieqi = lunar.getJieQi()
    if jieqi:
        tips = [f"今日节气「{jieqi}」，注意顺应节气调整作息。"] + tips

    # Add zodiac clash tip
    chong = lunar.getDayChongDesc()
    if chong:
        tips.append(f"今日{chong}，相关生肖的朋友行事多加留意。")

    return tips


def get_huangli(query_date: Optional[str] = None) -> dict:
    if query_date:
        dt = datetime.strptime(query_date, "%Y-%m-%d")
        query_d = dt.date()
        solar = Solar.fromYmd(dt.year, dt.month, dt.day)
    else:
        query_d = date.today()
        solar = Solar.fromYmd(query_d.year, query_d.month, query_d.day)

    today = date.today()
    is_future = query_d > today

    lunar = solar.getLunar()

    result = {
        "solar_date": solar.toYmd(),
        "lunar_year": lunar.getYearInChinese(),
        "lunar_month": lunar.getMonthInChinese(),
        "lunar_day": lunar.getDayInChinese(),
        "ganzhi_year": lunar.getYearInGanZhi(),
        "ganzhi_month": lunar.getMonthInGanZhi(),
        "ganzhi_day": lunar.getDayInGanZhi(),
        "zodiac": lunar.getYearShengXiao(),
        "chong": lunar.getDayChongDesc() or "",
        "week_day": lunar.getWeekInChinese(),
        "festivals": lunar.getFestivals() or [],
        "solar_term": lunar.getJieQi() or "",
        "is_future": is_future,
    }

    if is_future:
        result["dressing"] = None
        result["tips"] = []
    else:
        result["dressing"] = _generate_dressing_advice(lunar)
        result["tips"] = _generate_tips(lunar)

    return result
