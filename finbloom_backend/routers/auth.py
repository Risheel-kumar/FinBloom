# routers/auth.py
from fastapi import APIRouter, HTTPException, Depends, status, Body
from fastapi.security import OAuth2PasswordBearer
from typing import Optional
from uuid import uuid4
from datetime import datetime

from schemas import UserCreate, UserOut, Token
from storage import find_user_by_email, add_user
from auth_utils import get_password_hash, verify_password, create_access_token

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

@router.post("/register", response_model=dict)
async def register(user_in: UserCreate):
    existing = find_user_by_email(user_in.email)
    if existing:
        raise HTTPException(status_code=400, detail="User already exists with this email.")
    hashed = get_password_hash(user_in.password)
    user_obj = {
        "id": str(uuid4()),
        "name": user_in.name,
        "email": user_in.email,
        "password": hashed,
        "avatar": f"https://picsum.photos/seed/{user_in.email}/200/200",
        "joinDate": datetime.utcnow().strftime("%Y-%m-%d"),
    }
    add_user(user_obj)
    return {"message": "registered"}

@router.post("/login", response_model=Token)
async def login(data: dict = Body(...)):
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        raise HTTPException(status_code=400, detail="Email and password required")

    user = find_user_by_email(email)
    if not user:
        raise HTTPException(status_code=400, detail="User not found")

    if not verify_password(password, user["password"]):
        raise HTTPException(status_code=400, detail="Incorrect password")

    token = create_access_token(user["email"])
    return {"access_token": token, "token_type":"bearer"}
# Protected route example (frontend should call /auth/profile)
from fastapi import Security
import jwt
from auth_utils import decode_token

def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = decode_token(token)
        email = payload.get("sub")
        if not email:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
        user = find_user_by_email(email)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication credentials")

@router.get("/profile", response_model=UserOut)
async def profile(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["id"],
        "name": current_user["name"],
        "email": current_user["email"],
        "avatar": current_user.get("avatar"),
        "joinDate": current_user.get("joinDate"),
    }
