import feedparser
from newspaper import Article
from datetime import datetime
import time

FINANCE_FEEDS = [
    "https://news.google.com/rss/search?q=finance+OR+stock+market+OR+economy&hl=en-IN&gl=IN&ceid=IN:en",
    "https://feeds.a.dj.com/rss/RSSMarketsMain.xml",
    "https://www.moneycontrol.com/rss/latestnews.xml"
]

def fetch_full_articles(limit=10):
    """Fetch full finance news articles from multiple RSS feeds."""
    articles = []

    for feed_url in FINANCE_FEEDS:
        print(f"[Feed] Fetching from: {feed_url}")
        feed = feedparser.parse(feed_url)
        for entry in feed.entries[:limit]:
            try:
                url = entry.link
                title = entry.title
                published = entry.get("published", "")
                print(f"[Parsing] {title[:60]}...")

                article = Article(url)
                article.download()
                article.parse()
                time.sleep(0.5)

                articles.append({
                    "title": title,
                    "url": url,
                    "published": published,
                    "source": feed_url,
                    "text": article.text
                })
            except Exception as e:
                print(f"[ERROR] Failed to parse {entry.link}: {e}")

    return articles
