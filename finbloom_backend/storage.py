# storage.py
import os
import json
from typing import Any
from threading import Lock

from config import DATA_DIR

os.makedirs(DATA_DIR, exist_ok=True)
_USERS_FILE = os.path.join(DATA_DIR, "users.json")
_CHATS_DIR = os.path.join(DATA_DIR, "chats")

os.makedirs(_CHATS_DIR, exist_ok=True)

_lock = Lock()

def _read_json(path: str, default: Any):
    if not os.path.exists(path):
        return default
    with open(path, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return default

def _write_json(path: str, data: Any):
    with _lock:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)

# Users
def get_all_users():
    return _read_json(_USERS_FILE, [])

def save_all_users(users):
    _write_json(_USERS_FILE, users)

def find_user_by_email(email: str):
    users = get_all_users()
    for u in users:
        if u.get("email") == email:
            return u
    return None

def add_user(user_obj: dict):
    users = get_all_users()
    users.append(user_obj)
    save_all_users(users)

# Chat storage (per-user)
def _user_chat_file(user_id: str):
    os.makedirs(_CHATS_DIR, exist_ok=True)
    return os.path.join(_CHATS_DIR, f"{user_id}.json")

def get_user_chats(user_id: str):
    return _read_json(_user_chat_file(user_id), [])

def save_user_chats(user_id: str, chats):
    _write_json(_user_chat_file(user_id), chats)
