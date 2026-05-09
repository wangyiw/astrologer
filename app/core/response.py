from fastapi.responses import JSONResponse


def ok(data=None, message: str = "success") -> JSONResponse:
    return JSONResponse(content={"code": 0, "message": message, "data": data})


def fail(message: str = "error", code: int = -1) -> JSONResponse:
    return JSONResponse(content={"code": code, "message": message, "data": None})
