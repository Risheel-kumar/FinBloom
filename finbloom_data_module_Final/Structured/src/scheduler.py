import os
import time
from datetime import datetime
from apscheduler.schedulers.background import BackgroundScheduler
from app.fetchers.bse_fetcher import fetch_bse_intraday, fetch_all_bse_symbols
from app.fetchers.yahoo_fetcher import fetch_yahoo_historical
from app.config import Config
import sys
sys.stdout.reconfigure(encoding='utf-8')

def cleanup_intraday():
    """Delete all intraday data files every midnight."""
    folder = Config.INTRADAY_DIR
    print(f"[Cleanup]  Deleting old intraday data in {folder}...")
    for filename in os.listdir(folder):
        try:
            file_path = os.path.join(folder, filename)
            if os.path.isfile(file_path):
                os.remove(file_path)
        except Exception as e:
            print(f"[Cleanup ERROR] Could not delete {file_path}: {e}")
    print("[Cleanup]  Intraday data cleared for a new trading day.\n")

def start_scheduler():
    print("[Scheduler] Starting jobs...")
    scheduler = BackgroundScheduler()

    # Fetch symbols once at startup
    companies = fetch_all_bse_symbols()
    symbols = list(companies.keys())[:100]  # Limit to 100 for safety

    # 🟢 Run once immediately (no waiting)
    print("[Scheduler]  Running immediate fetch to verify system...")
    #fetch_bse_intraday()  # run now
    fetch_yahoo_historical(symbols)

    # 🕛 Schedule recurring jobs
    scheduler.add_job(fetch_bse_intraday, "interval", minutes=5)
    scheduler.add_job(fetch_yahoo_historical, "interval", hours=1, args=[symbols])
    scheduler.add_job(cleanup_intraday, "cron", hour=0, minute=0)

    scheduler.start()
    print("[Scheduler]  Jobs running: BSE every 5 min, Yahoo every 1 hr, Cleanup at midnight.\n")

    try:
        while True:
            time.sleep(60)
    except KeyboardInterrupt:
        scheduler.shutdown()
        print("[Scheduler] Stopped gracefully.")
