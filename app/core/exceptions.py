from enum import IntEnum


class ErrorCode(IntEnum):
    SYSTEM = 10000
    NETWORK = 10001
    PARAM = 10100
    AUTH = 10200
    LLM = 10300
    BUSINESS = 10400
    NOT_FOUND = 10404


class CommonException(Exception):
    def __init__(self, message: str, code: ErrorCode = ErrorCode.BUSINESS):
        self.message = message
        self.code = code
        super().__init__(self.message)


class ParamException(CommonException):
    def __init__(self, message: str):
        super().__init__(message, ErrorCode.PARAM)


class NotFoundException(CommonException):
    def __init__(self, message: str = "Resource not found"):
        super().__init__(message, ErrorCode.NOT_FOUND)


class LLMException(CommonException):
    def __init__(self, message: str):
        super().__init__(message, ErrorCode.LLM)
