# routers/chat.py
from fastapi import APIRouter, Depends, HTTPException
from typing import List
from uuid import uuid4
from datetime import datetime

from schemas import ChatRequest, ChatResponse, ChatMessage
from routers.auth import get_current_user
from storage import get_user_chats, save_user_chats
from services.finbloom_agent import query_agent

router = APIRouter()

# @router.post("/send", response_model=ChatResponse)
# async def send_chat(payload: ChatRequest, current_user: dict = Depends(get_current_user)):
#     """
#     Accepts: { message, selectedSources, location }
#     Returns: { id, text, sources }
#     Also saves both user message and ai response to local file storage (data/chats/<user_id>.json)
#     """
#     user_id = current_user["id"]
#     user_chats = get_user_chats(user_id)

#     # Save user message
#     user_msg = {
#         "id": str(uuid4()),
#         "sender": "user",
#         "text": payload.message,
#         "timestamp": datetime.utcnow().isoformat(),
#         "sources": []
#     }
#     # Append to current "active thread" - for simplicity each send creates/updates "recent" thread list
#     # We'll store messages array keyed as a list-of-threads; keep a single "current" thread with id 'inbox' by default
#     if not user_chats:
#         user_chats = [{"thread_id": "inbox", "title": "Inbox", "messages": []}]
#     # put message in the first thread
#     user_chats[0]["messages"].append(user_msg)
#     save_user_chats(user_id, user_chats)

#     # Query agent
#     agent_result = await query_agent(payload.message, user_id=user_id)

#     ai_msg = {
#         "id": agent_result.get("id") or str(uuid4()),
#         "sender": "ai",
#         "text": agent_result.get("text", ""),
#         "timestamp": datetime.utcnow().isoformat(),
#         "sources": agent_result.get("sources", []),
#     }
#     user_chats[0]["messages"].append(ai_msg)
#     # update thread title/lastMessage/timestamp for history view
#     user_chats[0]["title"] = payload.message[:60] + ("..." if len(payload.message) > 60 else "")
#     user_chats[0]["lastMessage"] = ai_msg["text"][:120]
#     user_chats[0]["timestamp"] = ai_msg["timestamp"]

#     save_user_chats(user_id, user_chats)

#     return ChatResponse(id=ai_msg["id"], text=ai_msg["text"], sources=ai_msg.get("sources", []))

@router.post("/send", response_model=ChatResponse)
async def send_chat(payload: ChatRequest, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    print(f"💬 Incoming chat from {user_id}: {payload.message}")

    agent_result = await query_agent(payload.message, user_id=user_id)
    print(f"🧠 Backend response to frontend:\n{agent_result['text'][:200]}{'...' if len(agent_result['text']) > 200 else ''}")

    return ChatResponse(
        id=agent_result["id"],
        text=agent_result["text"],
        sources=agent_result.get("sources", []),
    )
