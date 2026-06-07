# routers/history.py
from fastapi import APIRouter, Depends, HTTPException
from typing import List
from routers.auth import get_current_user
from storage import get_user_chats, save_user_chats
from uuid import uuid4

router = APIRouter()

@router.get("/", response_model=List[dict])
async def get_history(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    chats = get_user_chats(user_id)
    # Map threads to the minimal ChatThread shape expected by frontend (id, title, lastMessage, timestamp)
    result = []
    for t in chats:
        result.append({
            "id": t.get("thread_id", str(uuid4())),
            "title": t.get("title", "Conversation"),
            "lastMessage": t.get("lastMessage", "") or (t.get("messages")[-1]["text"] if t.get("messages") else ""),
            "timestamp": t.get("timestamp", "")
        })
    return result

@router.delete("/{thread_id}")
async def delete_thread(thread_id: str, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    chats = get_user_chats(user_id)
    new = [t for t in chats if t.get("thread_id") != thread_id]
    save_user_chats(user_id, new)
    return {"message": "deleted"}
