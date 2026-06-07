# config.py
import os
from datetime import timedelta

SECRET_KEY = os.getenv("FINBLOOM_SECRET_KEY", "change-me-to-a-secure-random-string")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("FINBLOOM_TOKEN_EXPIRE_MINUTES", "60"))
DATA_DIR = os.getenv("FINBLOOM_DATA_DIR", "data")
PORT = int(os.getenv("FINBLOOM_PORT", "8000"))

# Derived
ACCESS_TOKEN_EXPIRE = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
