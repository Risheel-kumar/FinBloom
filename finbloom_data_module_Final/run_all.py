import subprocess
import threading
import time
import os
from datetime import datetime
import sys
sys.stdout.reconfigure(encoding='utf-8')

# =============================
# CONFIGURATION
# =============================

# Root of your FinBloom project
ROOT_DIR = r"D:\projects\FinBloom\Project\finbloom_data_module_Final"

# Log directory
LOG_DIR = os.path.join(ROOT_DIR, "logs")

# Use your virtual environment Python executable
PYTHON_EXE = os.path.join(ROOT_DIR, ".venv", "Scripts", "python.exe")

# Paths to main scripts
STRUCTURED_PATH = os.path.join(ROOT_DIR, "Structured", "src", "main.py")
UNSTRUCTURED_PATH = os.path.join(ROOT_DIR, "Unstructured", "src", "main.py")

# Ensure log directory exists
os.makedirs(LOG_DIR, exist_ok=True)


def log_message(message: str):
    """Write launcher logs with timestamp to console and log file."""
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    log_line = f"[{timestamp}] {message}"
    print(log_line)
    with open(os.path.join(LOG_DIR, "launcher.log"), "a", encoding="utf-8") as log_file:
        log_file.write(log_line + "\n")


def run_module(name: str, script_path: str, log_filename: str):
    """Continuously run a module and restart it if it stops."""
    log_path = os.path.join(LOG_DIR, log_filename)

    while True:
        try:
            log_message(f"🚀 Starting {name} module from {script_path}...")
            with open(log_path, "a", encoding="utf-8") as log_file:
                log_file.write(f"\n--- Started at {datetime.now()} ---\n")
                process = subprocess.Popen(
                    [PYTHON_EXE, script_path],
                    cwd=os.path.dirname(script_path),  # ✅ run inside its own folder
                    stdout=log_file,
                    stderr=log_file,
                    text=True,
                )
                process.wait()
        except Exception as e:
            log_message(f"❌ {name} module crashed: {e}")
        log_message(f"🔁 Restarting {name} module in 10 seconds...")
        time.sleep(10)


def main():
    """Launch both Structured and Unstructured modules."""
    log_message("🚀 Initializing FinBloom Unified Data Engine...")

    # Start threads
    structured_thread = threading.Thread(
        target=run_module,
        args=("Structured", STRUCTURED_PATH, "structured.log"),
        daemon=True,
    )
    unstructured_thread = threading.Thread(
        target=run_module,
        args=("Unstructured", UNSTRUCTURED_PATH, "unstructured.log"),
        daemon=True,
    )

    # Start modules
    structured_thread.start()
    log_message("✅ Structured module launched.")
    time.sleep(15)  # Give Structured module time for DB initialization

    unstructured_thread.start()
    log_message("✅ Unstructured module launched.")

    try:
        while True:
            time.sleep(60)
    except KeyboardInterrupt:
        log_message("⛔ Shutting down all modules...")
        os._exit(0)


if __name__ == "__main__":
    main()
