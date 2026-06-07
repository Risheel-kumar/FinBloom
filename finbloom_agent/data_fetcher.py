import os
import pandas as pd

class DataFetcher:
    def __init__(self, config):
        self.config = config

    # ================== STRUCTURED ==================
    def fetch_structured_data(self, company_name: str):
        """
        Returns RAW CSV STRING (df.to_csv).
        Never return emojis or formatted text.
        Router needs raw CSV for pandas computations.
        """
        intraday_path = self.config["data_paths"]["structured_intraday"]
        historical_path = self.config["data_paths"]["structured_historical"]

        normalized_name = company_name.lower().replace(" ", "_")

        # Check intraday first, then historical
        for folder in [intraday_path, historical_path]:
            for file in os.listdir(folder):
                if normalized_name in file.lower():
                    full_path = os.path.join(folder, file)

                    try:
                        df = pd.read_csv(full_path)
                    except Exception as e:
                        return f"❌ Error reading structured CSV: {e}"

                    # normalize column names
                    df.columns = [c.strip().lower() for c in df.columns]

                    # return RAW CSV string for router
                    return df.to_csv(index=False)

        return f"❌ No structured data found for {company_name}"

    # ================== UNSTRUCTURED ==================
    def fetch_unstructured_data(self, company_name: str):
        """
        Returns RAW NEWS TEXT (NOT wrapped in emojis).
        Router handles formatting & extraction.
        """
        folder = self.config["data_paths"]["unstructured"]

        if not company_name or company_name == "Unknown":
            return "❌ No company name identified for unstructured data."

        normalized = company_name.lower()
        normalized_alt = normalized.replace(" ", "_")

        matched_files = []
        for f in os.listdir(folder):
            fname = f.lower()
            if not fname.endswith(".txt"):
                continue
            if normalized in fname or normalized_alt in fname:
                matched_files.append(os.path.join(folder, f))

        if not matched_files:
            return f"❌ No unstructured news found for {company_name}"

        # newest file
        matched_files.sort(key=os.path.getmtime, reverse=True)
        latest_file = matched_files[0]

        with open(latest_file, "r", encoding="utf-8") as f:
            content = f.read()

        return content  # return RAW NEWS TEXT
