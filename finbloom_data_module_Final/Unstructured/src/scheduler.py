import schedule
import time
from fetcher import fetch_full_articles
from utils import save_article

def job():
    print("[Scheduler]  Fetching latest finance articles...")
    articles = fetch_full_articles(limit=10)
    for article in articles:
        save_article(article)
    print(f"[Scheduler]  Saved {len(articles)} articles.")

def run_continuously(interval_hours=1):
    """Run job every given number of hours (default = 1)."""
    schedule.every(interval_hours).hours.do(job)
    job()  # Run immediately on startup

    print(f"[Scheduler]  Job scheduled every {interval_hours} hour(s).")
    while True:
        schedule.run_pending()
        time.sleep(30)
