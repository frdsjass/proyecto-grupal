from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, data, analitica  # <--- Agregamos analitica aquí
from app.config.database import engine, Base

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="API de Seguridad - Cooperativa San Pedro",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(data.router)
app.include_router(analitica.router) # <--- Conectamos la ruta de riesgos

@app.get("/")
def read_root():
    return {"mensaje": "¡Backend en línea!"}