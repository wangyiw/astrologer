from pydantic import BaseModel


class CastDivinationRequest(BaseModel):
    question: str = ""
