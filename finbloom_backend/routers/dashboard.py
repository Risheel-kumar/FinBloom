# finbloom_backend/routers/dashboard.py
from fastapi import APIRouter
import sys, os, random, datetime

# ✅ Ensure the data fetcher path is recognized
DATA_MODULE_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../finbloom_data_module_Final"))
if DATA_MODULE_PATH not in sys.path:
    sys.path.insert(0, DATA_MODULE_PATH)

try:
    from Structured.src.app.fetchers import bse_fetcher
except Exception as e:
    print("⚠️ Could not import bse_fetcher:", e)
    bse_fetcher = None

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

# ---------------------------
# Portfolio Endpoint
# ---------------------------
@router.get("/portfolio")
def get_portfolio_data():
    """
    Generate real-time portfolio allocation and growth data using BSE intraday data.
    Falls back to mock data if fetcher fails.
    """
    try:
        companies = ["TCS", "INFY", "RELIANCE", "HDFCBANK", "SBIN"]
        portfolio = []
        total_value = 0

        if bse_fetcher:
            for company in companies:
                try:
                    data = bse_fetcher.get_intraday_data(company)
                    if not data or not isinstance(data, list):
                        continue

                    last_entry = data[-1]
                    last_price = last_entry.get("close") or last_entry.get("Close")
                    if not last_price:
                        continue

                    qty = random.randint(5, 20)
                    value = float(last_price) * qty
                    portfolio.append({
                        "name": company,
                        "value": round(value, 2),
                        "color": "#" + ''.join([random.choice("0123456789ABCDEF") for _ in range(6)]),
                    })
                    total_value += value
                except Exception as suberr:
                    print(f"⚠️ Failed fetching {company}: {suberr}")
                    continue
        else:
            raise ImportError("bse_fetcher not loaded")

        if not portfolio:
            raise ValueError("No portfolio data available")

        history = [
            {
                "name": (datetime.date.today() - datetime.timedelta(days=i)).strftime("%b %d"),
                "value": total_value + random.randint(-15000, 15000),
            }
            for i in range(30)
        ][::-1]

        return {"allocation": portfolio, "totalValue": total_value, "history": history}

    except Exception as e:
        print("⚠️ Dashboard portfolio fallback:", e)
        allocations = [
            {"name": "Stocks", "value": 620000, "color": "#00c853"},
            {"name": "Mutual Funds", "value": 280000, "color": "#0091ea"},
            {"name": "Gold", "value": 150000, "color": "#ffab00"},
            {"name": "Cash", "value": 50000, "color": "#d50000"},
        ]
        total_value = sum(a["value"] for a in allocations)
        history = [{"name": f"Day {i+1}", "value": total_value + random.randint(-20000, 20000)} for i in range(30)]
        return {"allocation": allocations, "totalValue": total_value, "history": history}


# ---------------------------
# News & Alerts Endpoints
# ---------------------------
@router.get("/news")
def get_latest_news():
    """Fetch latest financial news."""
    try:
        from finbloom_data_module_Final import data_fetcher
        articles = data_fetcher.fetch_latest_news(limit=6)
        return {"articles": articles}
    except Exception as e:
        print("⚠️ News fallback:", e)
        fallback_news = [
            {
                "id": "1",
                "title": "Market opens flat amid global cues",
                "source": "Bloomberg",
                "url": "#",
                "timestamp": datetime.datetime.now().strftime("%H:%M"),
                "imageUrl": "",
            },
            {
                "id": "2",
                "title": "Tech sector shows recovery signals",
                "source": "Reuters",
                "url": "#",
                "timestamp": datetime.datetime.now().strftime("%H:%M"),
                "imageUrl": "",
            },
        ]
        return {"articles": fallback_news}


@router.get("/alerts")
def get_price_alerts():
    """Example static price alerts (extendable to database later)."""
    return [
        {"ticker": "TCS", "target": 4200, "condition": "above"},
        {"ticker": "INFY", "target": 1520, "condition": "below"},
        {"ticker": "RELIANCE", "target": 2800, "condition": "above"},
    ]
