from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.chat import router as chat_router

app = FastAPI(
    title="SurakshaAI API",
    description="Emergency Response Assistance System",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "project": "SurakshaAI",
        "status": "running",
        "message": "SurakshaAI backend is operational"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}


app.include_router(chat_router)