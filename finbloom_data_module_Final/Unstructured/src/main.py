from scheduler import run_continuously
import sys
sys.stdout.reconfigure(encoding='utf-8')

if __name__ == "__main__":
    print("[Main]  Starting Unstructured Data Module...")
    run_continuously(interval_hours=1)
