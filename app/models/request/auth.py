from pydantic import BaseModel, field_validator


class RegisterRequest(BaseModel):
    username: str
    password: str

    @field_validator("username")
    @classmethod
    def username_valid(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2 or len(v) > 30:
            raise ValueError("用户名长度需在2-30个字符之间")
        return v

    @field_validator("password")
    @classmethod
    def password_valid(cls, v: str) -> str:
        if len(v) < 4 or len(v) > 64:
            raise ValueError("密码长度需在4-64个字符之间")
        return v


class LoginRequest(BaseModel):
    username: str
    password: str
