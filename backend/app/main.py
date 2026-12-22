"""FastAPI application entrypoint for Bolsillo DeFindex MVP."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router

app = FastAPI(
    title="Bolsillo - Alcancía DeFindex Stellar API",
    version="1.0.0",
    description="Backend en Python para redondeo automático, parsing bancario Perú, cuentas Stellar patrocinadas y bóveda DeFindex.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
