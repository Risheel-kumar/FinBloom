import re

class QueryClassifier:
    @staticmethod
    def classify(query: str) -> str:
        """
        Classifies the query type:
        - structured: quantitative / company / OHLCV / stock related
        - unstructured: qualitative / news / rating / analyst reports
        - financial_general: finance-related but not tied to local data
        """
        q = query.lower().strip()

        structured_keywords = [
            "price", "ohlcv", "volume", "ratio", "trend", "data", "chart", "performance", "returns",
            "pe ratio", "open", "close", "high", "low"
        ]
        unstructured_keywords = [
            "news", "report", "target", "rating", "analysis", "forecast", "update"
        ]
        finance_general_keywords = [
            "stock market", "inflation", "interest rate", "mutual fund", "etf", "investment",
            "banking", "economy", "recession", "bull market", "bear market", "portfolio",
            "finance", "financial", "money", "budget", "tax", "loan", "credit", "debt", "policy"
        ]

        # detect structured
        if any(k in q for k in structured_keywords):
            return "structured"
        # detect unstructured
        if any(k in q for k in unstructured_keywords):
            return "unstructured"
        # detect general finance domain
        if any(k in q for k in finance_general_keywords):
            return "financial_general"
        # fallback
        return "general"
