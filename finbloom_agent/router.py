# ========================= router.py =============================
import os
import re
import pandas as pd
from io import StringIO

from query_classifier import QueryClassifier
from data_fetcher import DataFetcher
from gemini_connector import GeminiConnector
from data_augmenter import DataAugmenter
from indicators import compute_technical_indicators
from sentiment_extractor import extract_sentiment_and_target
from response_formatter import format_final_response
from prompt_constructor import build_prompt


class FinBloomRouter:
    def __init__(self, config):
        self.config = config
        self.fetcher = DataFetcher(config)
        self.gemini = GeminiConnector(config["gemini_model"])
        self.augmenter = DataAugmenter(self.gemini)

        self.last_company = None
        self.last_query_type = None
        self.memory_context = ""

    def process_query(self, user_query: str) -> str:
        print(f"\n🧠 Processing Query: {user_query}")
        query_type = QueryClassifier.classify(user_query)
        print(f"🔍 Detected query type: {query_type}")

        intent = self.detect_intent(user_query)
        print(f"🎯 Detected intent: {intent}")

        company_name = self.extract_company_name(user_query)
        if (company_name == "Unknown" or not company_name) and self.last_company:
            company_name = self.last_company
            print(f"🧩 Reusing company from memory: {company_name}")

        self.last_company = company_name
        self.last_query_type = query_type
        self.memory_context = f"Currently discussing {company_name}"

        # FETCH LOCAL DATA
        structured_txt = self.fetcher.fetch_structured_data(company_name)
        news_txt = self.fetcher.fetch_unstructured_data(company_name)

        # PARSE STRUCTURED CSV
        structured_df_parsed = None
        try:
            if isinstance(structured_txt, str) and "," in structured_txt:
                structured_df_parsed = pd.read_csv(StringIO(structured_txt))
        except Exception as e:
            print("⚠️ Error parsing structured CSV:", e)

        # 1) TECHNICAL INDICATORS
        technical = {}
        if structured_df_parsed is not None:
            try:
                technical = compute_technical_indicators(structured_df_parsed)
            except Exception as e:
                print("⚠️ Tech indicator error:", e)

        # 2) NEWS SENTIMENT
        news_meta = {}
        if news_txt and "❌" not in news_txt:
            try:
                news_meta = extract_sentiment_and_target(news_txt)
            except Exception:
                pass

        # 3) FUNDAMENTALS (EPS via Gemini)
        fundamentals = {}
        if intent == "valuation":
            print("📡 Fetching EPS via Gemini...")
            eps = self.augmenter.fetch_eps_ttm(company_name)
            if eps:
                fundamentals["eps_ttm"] = eps

        # Compute P/E if possible
        if technical.get("last_close") and fundamentals.get("eps_ttm"):
            try:
                pe_value = technical["last_close"] / fundamentals["eps_ttm"]
                fundamentals["computed_pe"] = pe_value
            except:
                fundamentals["computed_pe"] = None

        # HYBRID CONTEXT
        hybrid_parts = []

        if technical:
            hybrid_parts.append("TECHNICAL:\n" + "\n".join(f"{k}: {v}" for k, v in technical.items()))

        if fundamentals:
            hybrid_parts.append("FUNDAMENTALS:\n" + "\n".join(f"{k}: {v}" for k, v in fundamentals.items()))

        if news_meta:
            hybrid_parts.append(f"LATEST_NEWS:\n{news_txt[:1500]}")

        hybrid_context = "\n\n".join(hybrid_parts)

        # BUILD PROMPT
        prompt = build_prompt(
            user_query=user_query,
            fetched_data=hybrid_context,
            company=company_name,
            context_memory=self.memory_context,
            query_type=query_type
        )

        # CALL GEMINI
        print("🧠 Sending prompt to Gemini for reasoning...")
        gemini_output = self.gemini.get_response(prompt)

        # FORMAT FINAL ANSWER
        final_output = format_final_response(
            company=company_name,
            technical=technical,
            fundamentals=fundamentals,
            news_meta=news_meta,
            gemini_text=gemini_output
        )

        return final_output

    # =================== INTENT DETECTION ===================
    @staticmethod
    def detect_intent(query: str) -> str:
        q = query.lower()

        valuation_terms = [
            "p/e", "p e", "pe ratio", "p/e ratio",
            "price to earnings", "price-to-earnings",
            "p e ratio", "valuation", "pe of", "p e of"
        ]

        if any(t in q for t in valuation_terms):
            return "valuation"

        if any(t in q for t in ["should i buy", "should i sell", "buy it", "sell it", "hold it"]):
            return "investment_decision"

        if any(t in q for t in ["trend", "performance", "returns", "movement"]):
            return "performance"

        return "general"

    # =================== COMPANY EXTRACTION ===================
    @staticmethod
    def extract_company_name(query: str) -> str:
        q = query.lower()

        dirs = [
            "D:/projects/FinBloom/Project/finbloom_data_module_Final/data/structured/intraday",
            "D:/projects/FinBloom/Project/finbloom_data_module_Final/data/structured/historical",
            "D:/projects/FinBloom/Project/finbloom_data_module_Final/data/unstructured",
        ]

        candidates = set()
        stop = {
            "finance","target","buy","sell","reduce","accumulate",
            "stock","market","live","update","news","today","is","and","the"
        }

        for d in dirs:
            if not os.path.exists(d):
                continue
            for f in os.listdir(d):
                name = f.lower().replace(".csv","").replace(".txt","")
                for t in re.split(r"[_\s]+", name):
                    if len(t) > 2 and t.isalpha() and t not in stop:
                        candidates.add(t)

        for c in candidates:
            if c in q:
                return c.title()

        # fallback: biggest capitalized word
        m = re.findall(r"\b[A-Z][a-z]+\b", query)
        return m[-1].title() if m else "Unknown"
