from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.dialects.sqlite import JSON
from datetime import datetime
import uuid

from app.db.base import Base


class DivinationRecord(Base):
    __tablename__ = "divination_records"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    question = Column(Text, nullable=False)
    lines = Column(JSON, nullable=False)  # [6,7,8,9,8,7]
    original_hexagram_id = Column(Integer, nullable=False)
    original_hexagram_name = Column(String(10), nullable=False)
    changed_hexagram_id = Column(Integer, nullable=True)
    changed_hexagram_name = Column(String(10), nullable=True)
    changing_lines = Column(JSON, nullable=True)  # [0, 3] 0-indexed positions
    ai_analysis = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
