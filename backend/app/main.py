from fastapi import FastAPI
from app.api.routes_auth import router as auth_router
from app.api.routes_catalog import router as catalog_router
from fastapi.middleware.cors import CORSMiddleware
from app.api.route_user_preferences import router as user_preferences_router

from app.api.routes_auth import router as auth_router




from app.core.config import settings
from app.core.db import init_db

app = FastAPI(title="Hey API", version="0.1.0")

@app.on_event("startup")
def startup():
    init_db(settings.DATABASE_URL)

@app.get("/health")
def health():
    return {"status": "ok"}

app.include_router(auth_router)
app.include_router(catalog_router)
app.include_router(user_preferences_router)
app.include_router(auth_router)

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)