# indicators.py
import pandas as pd
import numpy as np

def ensure_date_index(df: pd.DataFrame, date_col: str = "date") -> pd.DataFrame:
    if date_col in df.columns:
        df[date_col] = pd.to_datetime(df[date_col], errors="coerce")
        df = df.sort_values(by=date_col)
    return df

def sma(series: pd.Series, window: int):
    return series.rolling(window=window, min_periods=1).mean()

def returns_pct(series: pd.Series):
    try:
        return (series.iloc[-1] - series.iloc[0]) / series.iloc[0] * 100.0
    except Exception:
        return None

def volatility(series: pd.Series, window: int = 30):
    return series.pct_change().rolling(window=window, min_periods=1).std() * np.sqrt(252)  # annualized

def rsi(series: pd.Series, window: int = 14):
    delta = series.diff()
    up = delta.clip(lower=0)
    down = -1 * delta.clip(upper=0)
    ma_up = up.ewm(com=(window - 1), adjust=False).mean()
    ma_down = down.ewm(com=(window - 1), adjust=False).mean()
    rs = ma_up / (ma_down + 1e-12)
    rsi_val = 100 - (100 / (1 + rs))
    return rsi_val

def compute_technical_indicators(df: pd.DataFrame) -> dict:
    """
    Expects df with at least 'close' column and optional 'date'.
    Returns dictionary of computed indicators.
    """
    df_local = df.copy()
    df_local = ensure_date_index(df_local)
    result = {}
    if "close" in df_local.columns:
        close = pd.to_numeric(df_local["close"], errors="coerce").dropna()
        if close.empty:
            return result
        result["last_close"] = float(close.iloc[-1])
        result["avg_close_5"] = float(sma(close, 5).iloc[-1])
        result["avg_close_20"] = float(sma(close, 20).iloc[-1])
        result["avg_close_50"] = float(sma(close, 50).iloc[-1])
        result["return_pct_period"] = float(returns_pct(close.tail(126))) if len(close) >= 2 else None  # ~6 months trading days
        result["vol_30d_annualized"] = float(volatility(close, window=30).iloc[-1]) if len(close) >= 2 else None
        result["rsi_14"] = float(rsi(close, window=14).iloc[-1]) if len(close) >= 2 else None
        # trend
        result["short_term_trend"] = "uptrend" if result["last_close"] > result["avg_close_20"] else "downtrend"
    return result
