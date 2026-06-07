# import pandas as pd
# import time
# from datetime import datetime
# from nsepython import nsefetch
# from app.config import Config
# from app.db import SessionLocal
# from app.models import StockData
# import os

# def fetch_nse_symbols():
#     try:
#         data = nsefetch("https://www.nseindia.com/api/equity-stockIndices?index=NIFTY%20500")
#         symbols = [x["symbol"] for x in data["data"]]
#         print(f"[NSE] Loaded {len(symbols)} symbols.")
#         return symbols
#     except Exception as e:
#         print(f"[NSE ERROR] Could not load symbols: {e}")
#         return []

# def save_to_db(symbol, df, exchange, data_type):
#     db = SessionLocal()
#     try:
#         for _, row in df.iterrows():
#             entry = StockData(
#                 symbol=symbol,
#                 exchange=exchange,
#                 timestamp=row.get("timestamp") or datetime.utcnow(),
#                 open=row.get("open") or row.get("price"),
#                 high=row.get("high") or row.get("price"),
#                 low=row.get("low") or row.get("price"),
#                 close=row.get("close") or row.get("price"),
#                 volume=row.get("volume", 0),
#                 data_type=data_type
#             )
#             db.add(entry)
#         db.commit()
#     except Exception as e:
#         print(f"[DB ERROR] Failed to save {symbol}: {e}")
#     finally:
#         db.close()

# def fetch_nse_intraday(symbol):
#     """Fetch NSE intraday 5-min chart data for a symbol."""
#     try:
#         url = f"https://www.nseindia.com/api/chart-databyequity?symbol={symbol}"
#         data = nsefetch(url)
#         candles = data.get("grapthData", [])
#         if not candles:
#             print(f"[NSE] No intraday data found for {symbol}")
#             return

#         df = pd.DataFrame(candles, columns=["timestamp", "price"])
#         df["timestamp"] = pd.to_datetime(df["timestamp"], unit="ms")

#         os.makedirs(Config.INTRADAY_DIR, exist_ok=True)
#         path = f"{Config.INTRADAY_DIR}/{symbol}_intraday.csv"
#         df.to_csv(path, index=False)

#         save_to_db(symbol, df, "NSE", "intraday")
#         print(f"[NSE] ✅ Intraday data stored for {symbol}, rows={len(df)}")


#     except Exception as e:
#         print(f"[NSE ERROR] Intraday fetch failed for {symbol}: {e}")
#         time.sleep(1)
