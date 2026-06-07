# data_augmenter.py
import re
from typing import Optional

class DataAugmenter:
    """
    Uses the GeminiConnector (LLM) to fetch missing fundamentals like EPS, shares outstanding,
    and other basic company fundamentals. The methods expect a gemini_connector with a
    get_response(prompt: str) -> str interface.
    """
    def __init__(self, gemini_connector):
        self.gemini = gemini_connector

    def _query_scalar(self, company: str, field: str, hint: str = "") -> Optional[float]:
        """
        Generic scalar fetch. Returns float or None.
        field: e.g. "EPS (TTM)", "Shares Outstanding"
        """
        prompt = f"""
You are a financial research assistant. Provide ONLY the latest numeric value for this field for the company named below.

Company: {company}
Field: {field}
Return only a single line in the exact form:
{field}: <number>

If you cannot find a reliable numeric value, return:
{field}: Unknown
{hint}
"""
        resp = self.gemini.get_response(prompt)
        # parse number
        m = re.search(rf"{re.escape(field)}:\s*([0-9,.]+)", resp)
        if not m:
            # try to find any number
            m2 = re.search(r"([0-9]+(?:\.[0-9]+)?)", resp.replace(",", ""))
            if m2:
                try:
                    return float(m2.group(1))
                except:
                    return None
            return None
        num = m.group(1).replace(",", "")
        try:
            return float(num)
        except:
            return None

    def fetch_eps_ttm(self, company: str) -> Optional[float]:
        return self._query_scalar(company, "EPS (TTM)", hint="If possible, prefer trailing twelve months EPS (TTM).")

    def fetch_eps_last_quarter(self, company: str) -> Optional[float]:
        return self._query_scalar(company, "EPS (Latest Quarter)")

    def fetch_shares_outstanding(self, company: str) -> Optional[float]:
        return self._query_scalar(company, "Shares Outstanding (in numbers)")

    def fetch_market_cap(self, company: str) -> Optional[float]:
        return self._query_scalar(company, "Market Cap (INR Crore or INR)", hint="If returned in crores or millions, return the raw number and specify unit if possible.")
