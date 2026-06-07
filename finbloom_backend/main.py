# finbloom_backend/main.py
import sys
import os

# --- Dynamically add project paths for imports ---
CURRENT_DIR = os.path.dirname(__file__)
PROJECT_ROOT = os.path.abspath(os.path.join(CURRENT_DIR, ".."))
DATA_MODULE_PATH = os.path.join(PROJECT_ROOT, "finbloom_data_module_Final")

# Add both project root and data module to sys.path
for path in [PROJECT_ROOT, DATA_MODULE_PATH]:
    if path not in sys.path:
        sys.path.insert(0, path)

print("🔍 Python import paths:", sys.path[:3])  # for debugging
print("✅ finbloom_backend initialized.")

# --- Now safe to import FastAPI and routers ---
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, chat, history, dashboard, about

# --- Initialize FastAPI app ---
app = FastAPI(title="FinBloom Backend")

# --- CORS ---
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://localhost",
    "capacitor://localhost",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins + ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Include routers ---
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(chat.router, prefix="/chat", tags=["chat"])
app.include_router(history.router, prefix="/history", tags=["history"])
app.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
app.include_router(about.router, prefix="/about", tags=["about"])

# --- Root test endpoint ---
@app.get("/")
async def root():
    return {"status": "ok", "service": "FinBloom backend"}
