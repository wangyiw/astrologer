from pydantic import BaseModel
from typing import Optional


class DivinationResult(BaseModel):
    id: str
    question: str
    lines: list[int]
    original_hexagram_id: int
    original_hexagram_name: str
    original_hexagram_symbol: str
    original_hexagram_guaci: str
    changed_hexagram_id: Optional[int] = None
    changed_hexagram_name: Optional[str] = None
    changed_hexagram_symbol: Optional[str] = None
    changed_hexagram_guaci: Optional[str] = None
    changing_lines: list[int] = []
    changing_lines_detail: list[dict] = []
    ai_analysis: Optional[str] = None
    created_at: Optional[str] = None
