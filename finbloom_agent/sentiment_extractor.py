# sentiment_extractor.py
import re

def extract_sentiment_and_target(news_text: str) -> dict:
    """
    Very small heuristic parser:
    - looks for words: buy/sell/hold/accumulate/reduce/upgrade/downgrade
    - looks for target price patterns like 'target of Rs 1531' or 'target ₹1531'
    - returns sentiment, broker, target (float), and a short excerpt
    """
    text = news_text or ""
    text_low = text.lower()

    sentiment = None
    for tok in ["accumulate", "buy", "hold", "sell", "reduce", "upgrade", "downgrade", "neutral"]:
        if tok in text_low:
            sentiment = tok.title()
            break

    # broker: look for capitalized tokens near 'by' or end
    broker = None
    m_b = re.search(r'by\s+([A-Z][A-Za-z &\.]{2,40})', text)
    if m_b:
        broker = m_b.group(1).strip()

    # target price
    target = None
    m_t = re.search(r'target\s*(?:price\s*)?(?:of\s*)?(?:rs\.?\s*|₹\s*|inr\s*)?([0-9,]+(?:\.[0-9]+)?)', text, re.IGNORECASE)
    if m_t:
        try:
            target = float(m_t.group(1).replace(",", ""))
        except:
            target = None

    # excerpt: first 400 chars
    excerpt = text.strip()[:400]

    return {
        "sentiment": sentiment,
        "broker": broker,
        "target": target,
        "excerpt": excerpt
    }
