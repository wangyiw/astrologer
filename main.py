import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn

from setting import settings
from app.core.handlers import register_exception_handlers
from app.api.divination import router as divination_router
from app.api.huangli import router as huangli_router
from app.api.auth import router as auth_router

app = FastAPI(
    title="Astrologer",
    description="AI-powered I Ching divination platform",
    version="0.1.0",
)

register_exception_handlers(app)

app.include_router(auth_router, prefix="/api")
app.include_router(divination_router, prefix="/api")
app.include_router(huangli_router, prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    from app.db.base import init_db
    init_db()


STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")
if os.path.isdir(STATIC_DIR):
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")


@app.get("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=False,
        log_level="info",
    )
