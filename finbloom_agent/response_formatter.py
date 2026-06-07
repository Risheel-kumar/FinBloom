# response_formatter.py
from typing import Optional

def format_final_response(company: str,
                          technical: dict,
                          fundamentals: dict,
                          news_meta: dict,
                          gemini_text: str) -> str:
    """
    Compose a user-facing response that includes:
    - short analytical paragraph
    - bullets for indicators
    - sources
    """
    lines = []
    lines.append(f"**FinBloom — Research Summary for {company}**\n")

    # Short analysis from Gemini (prefer Gemini if present)
    if gemini_text:
        lines.append(gemini_text.strip())
        lines.append("")

    # Technical bullets
    if technical:
        lines.append("**Technical Snapshot:**")
        if "last_close" in technical:
            lines.append(f"- Last close: ₹{technical['last_close']:.2f}")
        if technical.get("avg_close_20") is not None:
            lines.append(f"- 20-day SMA: ₹{technical['avg_close_20']:.2f}")
        if technical.get("rsi_14") is not None:
            lines.append(f"- RSI(14): {technical['rsi_14']:.2f}")
        if technical.get("vol_30d_annualized") is not None:
            lines.append(f"- 30-day vol (annualized): {technical['vol_30d_annualized']:.2f}")
        lines.append("")

    # Fundamental bullets
    if fundamentals:
        lines.append("**Fundamentals:**")
        eps = fundamentals.get("eps_ttm")
        if eps:
            lines.append(f"- EPS (TTM): ₹{eps:.2f}")
            if technical and technical.get("last_close"):
                pe = technical["last_close"] / eps if eps and eps != 0 else None
                if pe:
                    lines.append(f"- Computed P/E: {pe:.2f}")
        if fundamentals.get("market_cap"):
            lines.append(f"- Market Cap: {fundamentals['market_cap']}")
        lines.append("")

    # News bullets
    if news_meta:
        lines.append("**Latest News Snapshot:**")
        if news_meta.get("sentiment"):
            lines.append(f"- Analyst sentiment: {news_meta['sentiment']}")
        if news_meta.get("target"):
            lines.append(f"- Reported target price: ₹{news_meta['target']}")
        if news_meta.get("broker"):
            lines.append(f"- Source / Broker: {news_meta['broker']}")
        lines.append(f"- Excerpt: {news_meta.get('excerpt','')}")
        lines.append("")

    # Source tag
    lines.append("_Sources: Local FinBloom Data Module (structured & news) + Gemini (for missing fundamentals & reasoning)._")
    return "\n".join(lines)
