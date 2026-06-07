# routers/about.py
from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def about():
    return {
        "project": "FinBloom",
        "description": "Knowledge-grounded financial assistant. This backend is a local filesystem-backed reference implementation.",
        "author": "FinBloom Team / Risheel",
        "version": "0.1.0"
    }
