import os
import time
import pandas as pd
import yfinance as yf
from datetime import datetime
from app.db import SessionLocal
from app.models import StockData
from app.config import Config

# Ensure directory exists
os.makedirs(Config.HISTORICAL_DIR, exist_ok=True)

def save_to_db(symbol, company_name, df):
    """Save historical data into PostgreSQL."""
    db = SessionLocal()
    try:
        for _, row in df.iterrows():
            stock = StockData(
                symbol=symbol,
                company_name=company_name,
                exchange="YAHOO",
                timestamp=row.name.to_pydatetime() if hasattr(row.name, "to_pydatetime") else datetime.now(),
                open=row.get("Open"),
                high=row.get("High"),
                low=row.get("Low"),
                close=row.get("Close"),
                volume=row.get("Volume"),
                data_type="historical",
            )
            db.add(stock)
        db.commit()
    except Exception as e:
        print(f"[DB ERROR] Failed to save Yahoo data for {symbol}: {e}")
        db.rollback()
    finally:
        db.close()


def save_to_csv(symbol, company_name, df):
    """Save historical data to CSV (replace file)."""
    try:
        filename = f"{symbol}_{company_name.replace(' ', '_')}.csv"
        path = os.path.join(Config.HISTORICAL_DIR, filename)

        # ✅ Save as UTF-8 to avoid charmap errors
        df.to_csv(path, index=False, encoding="utf-8")
        print(f"[Yahoo] ✅ Saved {company_name} ({symbol}) → {path}")
    except Exception as e:
        print(f"[Yahoo ERROR] Failed to save CSV for {symbol}: {e}")


def fetch_yahoo_historical(symbols):
    """Fetch 1-year historical OHLC data for each BSE company."""
    for symbol in symbols:
        try:
            yahoo_symbol = f"{symbol}.BO"  # ✅ Append .BO for BSE stocks
            ticker = yf.Ticker(yahoo_symbol)

            info = ticker.info
            company_name = info.get("longName", symbol)

            print(f"[Yahoo] Fetching {company_name} ({yahoo_symbol}) 1-year data...")
            df = ticker.history(period="1y", interval="1d")

            if df.empty:
                print(f"[Yahoo] ⚠ No data for {yahoo_symbol} — may be delisted or inactive.")
                continue

            df.reset_index(inplace=True)
            df["Date"] = pd.to_datetime(df["Date"])

            save_to_csv(symbol, company_name, df)
            save_to_db(symbol, company_name, df)

            time.sleep(1)  # Avoid hitting rate limits

        except Exception as e:
            print(f"[Yahoo ERROR] Failed {symbol}: {e}")
            time.sleep(1)
