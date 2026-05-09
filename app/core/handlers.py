from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.exceptions import CommonException
from app.core.response import fail


def register_exception_handlers(app: FastAPI):
    @app.exception_handler(CommonException)
    async def common_exception_handler(request: Request, exc: CommonException):
        return fail(message=exc.message, code=exc.code)

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError):
        return fail(message=str(exc.errors()), code=10100)

    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(request: Request, exc: StarletteHTTPException):
        return fail(message=exc.detail, code=exc.status_code)

    @app.exception_handler(Exception)
    async def generic_exception_handler(request: Request, exc: Exception):
        return fail(message=str(exc), code=10000)
