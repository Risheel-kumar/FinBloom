from pydantic import BaseModel, EmailStr, constr
from typing import List, Optional, Any

# Auth
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: constr(min_length=8, max_length=72)

class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr
    avatar: Optional[str] = None
    joinDate: Optional[str] = None

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    email: Optional[str] = None

# Chat
class ChatMessage(BaseModel):
    id: str
    sender: str  # 'user' | 'ai'
    text: str
    timestamp: Optional[str] = None
    sources: Optional[List[dict]] = []

class ChatRequest(BaseModel):
    message: str
    selectedSources: Optional[List[str]] = []
    location: Optional[Any] = None

class ChatResponse(BaseModel):
    id: str
    text: str
    sources: Optional[List[dict]] = []

# Dashboard / mocks
class PortfolioSummary(BaseModel):
    totalValue: float
    todaysGainLoss: float
    todaysGainLossPercent: float
    watchlistUp: int
    watchlistDown: int