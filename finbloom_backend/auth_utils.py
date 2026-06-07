from datetime import datetime, timedelta
from typing import Optional

from passlib.context import CryptContext
import jwt

import config

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)

def get_password_hash(password: str) -> str:
    # bcrypt supports max 72 bytes
    return pwd_context.hash(password[:72])

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password[:72], hashed_password)

def create_access_token(subject: str, expires_delta: Optional[timedelta] = None):
    if expires_delta is None:
        expires_delta = config.ACCESS_TOKEN_EXPIRE

    to_encode = {
        "sub": subject,
        "exp": datetime.utcnow() + expires_delta
    }

    encoded_jwt = jwt.encode(
        to_encode,
        config.SECRET_KEY,
        algorithm=config.ALGORITHM
    )

    return encoded_jwt

def decode_token(token: str):
    try:
        payload = jwt.decode(
            token,
            config.SECRET_KEY,
            algorithms=[config.ALGORITHM]
        )
        return payload

    except jwt.ExpiredSignatureError:
        raise

    except Exception:
        raise