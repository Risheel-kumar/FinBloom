import os
import time
import pandas as pd
from datetime import datetime, date, timedelta
from bsedata.bse import BSE
from app.db import SessionLocal
from app.models import StockData
from app.config import Config

# Ensure directories exist
os.makedirs(Config.INTRADAY_DIR, exist_ok=True)
os.makedirs(Config.HISTORICAL_DIR, exist_ok=True)

bse = BSE(update_codes=True)

def fetch_all_bse_symbols():
    """Fetch all BSE company codes + names."""
    try:
        stocks = bse.getScripCodes()
        print(f"[BSE] Loaded {len(stocks)} companies.")
        return stocks
    except Exception as e:
        print(f"[BSE ERROR] Failed to fetch company list: {e}")
        return {}


def save_to_db(symbol, company_name, data, data_type):
    """Save data into PostgreSQL."""
    db = SessionLocal()
    try:
        stock = StockData(
            symbol=symbol,
            company_name=company_name,
            exchange="BSE",
            timestamp=datetime.now(),
            open=data.get("dayOpen") or data.get("open"),
            high=data.get("dayHigh") or data.get("high"),
            low=data.get("dayLow") or data.get("low"),
            close=data.get("currentValue") or data.get("close"),
            volume=data.get("totalTradedQty") or 0.0,
            data_type=data_type,
        )
        db.add(stock)
        db.commit()
    except Exception as e:
        print(f"[DB ERROR] Failed to save {symbol}: {e}")
        db.rollback()
    finally:
        db.close()


def save_to_csv(symbol, company_name, data, folder, data_type):
    """Save data into a CSV file (replace if exists)."""
    try:
        df = pd.DataFrame([{
            "timestamp": datetime.now(),
            "symbol": symbol,
            "company_name": company_name,
            "open": data.get("dayOpen") or data.get("open"),
            "high": data.get("dayHigh") or data.get("high"),
            "low": data.get("dayLow") or data.get("low"),
            "close": data.get("currentValue") or data.get("close"),
            "volume": data.get("totalTradedQty") or 0.0,
            "data_type": data_type
        }])

        filename = f"{symbol}_{company_name.replace(' ', '_')}.csv"
        path = os.path.join(folder, filename)

        # ✅ Force UTF-8 encoding (prevents charmap error)
        df.to_csv(path, index=False, encoding="utf-8")

        print(f"[CSV] ✅ Updated {company_name} ({symbol}) → {path}")

    except Exception as e:
        print(f"[CSV ERROR] {symbol}: {e}")

def fetch_bse_intraday():
    """Fetch intraday (live) data for all BSE companies."""
    companies = fetch_all_bse_symbols()
    for code, name in companies.items():
        try:
            quote = bse.getQuote(code)
            if not quote:
                print(f"[BSE] No data for {name} ({code})")
                continue
            save_to_db(code, name, quote, "intraday")
            save_to_csv(code, name, quote, Config.INTRADAY_DIR, "intraday")
            time.sleep(0.5)
        except Exception as e:
            print(f"[BSE ERROR] Failed {name} ({code}): {e}")
            time.sleep(1)


def fetch_bse_historical(symbol, company_name):
    """Fetch historical data (mocked for demo — Yahoo handles this normally)."""
    try:
        # You can connect to a true BSE historical API here if needed.
        today = date.today()
        past = today - timedelta(days=365)
        df = pd.DataFrame({
            "date": pd.date_range(start=past, end=today, freq="D"),
            "open": 100,
            "high": 110,
            "low": 90,
            "close": 105,
            "volume": 1000
        })

        filename = f"{symbol}_{company_name.replace(' ', '_')}.csv"
        path = os.path.join(Config.HISTORICAL_DIR, filename)
        df.to_csv(path, index=False)

        print(f"[BSE]  Historical data saved for {company_name} ({symbol}) → {path}")

    except Exception as e:
        print(f"[BSE ERROR] Historical fetch failed for {symbol}: {e}")
