import json
from typing import AsyncIterator, Optional


def _sse_event(data: dict) -> str:
    return f"data: {json.dumps(data, ensure_ascii=False)}\n\n"


async def sse_response(generator: AsyncIterator[dict]) -> AsyncIterator[str]:
    """Wrap an async generator of dicts into SSE-formatted strings."""
    async for item in generator:
        yield _sse_event(item)
    yield _sse_event({"type": "done", "content": ""})


def sse_format(data: dict) -> str:
    return _sse_event(data)


def sse_ok(data=None, message: str = "success") -> str:
    return _sse_event({"code": 0, "message": message, "data": data})


def sse_fail(message: str = "error", code: int = -1) -> str:
    return _sse_event({"code": code, "message": message, "data": None})


def sse_done() -> str:
    return _sse_event({"type": "done", "content": ""})
