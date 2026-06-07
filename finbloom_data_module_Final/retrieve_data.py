import os
import pandas as pd
from datetime import datetime

# =========================
# CONFIGURATION
# =========================
STRUCTURED_DIR = r"D:\projects\FinBloom\finbloom_data_module_Final\data\structured"
UNSTRUCTURED_DIR = r"D:\projects\FinBloom\finbloom_data_module_Final\data\unstructured"

# =========================
# STRUCTURED DATA RETRIEVAL
# =========================
def get_structured_data(company_query):
    """
    Fetch today's High, Low, Close for given company or symbol.
    Supports both 'ABB India Limited' or '500002'.
    """
    intraday_dir = os.path.join(STRUCTURED_DIR, "intraday")

    if not os.path.exists(intraday_dir):
        print(f"[Structured] ❌ Intraday directory not found: {intraday_dir}")
        return

    matched_files = [
        f for f in os.listdir(intraday_dir)
        if company_query.lower().replace(" ", "_") in f.lower()
    ]

    if not matched_files:
        print(f"[Structured] ⚠ No intraday data found for '{company_query}'.")
        return

    for file in matched_files:
        file_path = os.path.join(intraday_dir, file)
        try:
            df = pd.read_csv(file_path)
            if df.empty:
                continue

            if "timestamp" in df.columns:
                df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")

            today = datetime.now().date()
            today_data = df[df["timestamp"].dt.date == today]

            if today_data.empty:
                print(f"[Structured] ℹ No data for today in {file}")
                continue

            latest = today_data.iloc[-1]

            print(f"\n📊 STRUCTURED DATA — {file.replace('.csv','')}")
            print(f"Timestamp: {latest['timestamp']}")
            print(f"High: {latest['high']}")
            print(f"Low: {latest['low']}")
            print(f"Close: {latest['close']}")
            return
        except Exception as e:
            print(f"[Structured ERROR] Could not read {file}: {e}")


# =========================
# UNSTRUCTURED DATA RETRIEVAL
# =========================
def get_unstructured_data(keyword):
    """Search local news files for the keyword and display relevant articles."""
    print(f"\n📰 Searching news articles for: {keyword}")

    if not os.path.exists(UNSTRUCTURED_DIR):
        print(f"[Unstructured] ❌ Directory not found: {UNSTRUCTURED_DIR}")
        return

    found = False

    for file in os.listdir(UNSTRUCTURED_DIR):
        if not file.endswith(".txt"):
            continue

        file_path = os.path.join(UNSTRUCTURED_DIR, file)
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()

        if keyword.lower() in content.lower():
            found = True
            print(f"\n--- 🗞 {file} ---")
            preview = content[:1000] + "..." if len(content) > 1000 else content
            print(preview)

    if not found:
        print(f"[Unstructured] ⚠ No articles found for '{keyword}'.")


# =========================
# MAIN EXECUTION
# =========================
if __name__ == "__main__":
    print("=== 🔍 FinBloom Data Retrieval Demo ===")

    # DEMO QUERIES (You can edit these)
    get_structured_data("ABB India Limited")  # Example from structured data
    get_unstructured_data("Patel Engineering")  # Example from unstructured data

    print("\n✅ Retrieval Complete.")
