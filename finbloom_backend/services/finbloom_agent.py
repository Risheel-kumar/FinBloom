# finbloom_backend/services/finbloom_agent.py
import os, sys, time, traceback, json
from typing import Dict

# --- Ensure FinBloom Agent path ---
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
AGENT_PATH = os.path.join(PROJECT_ROOT, "finbloom_agent")
if AGENT_PATH not in sys.path:
    sys.path.append(AGENT_PATH)

try:
    from router import FinBloomRouter
except Exception as e:
    print("[ERROR] Could not import FinBloomRouter:", e)
    FinBloomRouter = None

_agent_instance = None

def get_agent_instance():
    """Initialize FinBloomRouter once with config.json if available"""
    global _agent_instance
    if _agent_instance is None and FinBloomRouter:
        try:
            config_path = os.path.join(AGENT_PATH, "config.json")
            if os.path.exists(config_path):
                with open(config_path, "r") as f:
                    config = json.load(f)
            else:
                config = {
                    "gemini_model": "local-agent",
                    "data_paths": {
                        "structured_intraday": "D:/projects/FinBloom/Project/finbloom_data_module_Final/data/structured/intraday",
                        "structured_historical": "D:/projects/FinBloom/Project/finbloom_data_module_Final/data/structured/historical",
                        "unstructured": "D:/projects/FinBloom/Project/finbloom_data_module_Final/data/unstructured",
                    },
                }

            _agent_instance = FinBloomRouter(config)
            print("✅ FinBloomRouter initialized (safe mode)")
        except Exception as e:
            print("❌ Could not initialize FinBloomRouter:", e)
            traceback.print_exc()
            _agent_instance = None
    return _agent_instance


async def query_agent(message: str, user_id: str = "anon") -> Dict[str, str]:
    """Safely call FinBloom Agent and guarantee a usable string response."""
    agent = get_agent_instance()
    if not agent:
        return {
            "id": str(int(time.time() * 1000)),
            "text": "⚠️ FinBloom Agent not initialized.",
            "sources": [],
        }

    try:
        result = agent.process_query(message)
        if not result or not isinstance(result, str):
            result = "⚠️ Agent did not return any readable response."
    except Exception as e:
        traceback.print_exc()
        result = f"❌ Agent error: {e}"

    # Always return a valid text
    return {
        "id": str(int(time.time() * 1000)),
        "text": result,
        "sources": [],
    }
