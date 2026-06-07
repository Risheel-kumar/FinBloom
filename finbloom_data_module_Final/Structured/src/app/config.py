import os

class Config:
    DB_URL = os.getenv(
        "DATABASE_URL",
        "postgresql+psycopg2://postgres:Risheel_15@localhost:5432/postgres"
    )

    # ✅ Unified data base directory
    BASE_DIR = r"D:\projects\FinBloom\Project\finbloom_data_module_Final\data"

    # ✅ Structured data folder (inside data/)
    DATA_DIR = os.path.join(BASE_DIR, "structured")

    # ✅ Subdirectories for structured data
    HISTORICAL_DIR = os.path.join(DATA_DIR, "historical")
    INTRADAY_DIR = os.path.join(DATA_DIR, "intraday")

    # ✅ Fetch interval (5 min)
    FETCH_INTERVAL_MIN = 5


# Ensure all folders exist
os.makedirs(Config.DATA_DIR, exist_ok=True)
os.makedirs(Config.HISTORICAL_DIR, exist_ok=True)
os.makedirs(Config.INTRADAY_DIR, exist_ok=True)
