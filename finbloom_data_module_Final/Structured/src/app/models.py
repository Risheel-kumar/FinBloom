from sqlalchemy import Column, Integer, String, Float, DateTime
from app.db import Base

class StockData(Base):
    __tablename__ = "stock_data"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, index=True)
    company_name = Column(String)  # ✅ NEW
    exchange = Column(String, index=True)
    timestamp = Column(DateTime)
    open = Column(Float)
    high = Column(Float)
    low = Column(Float)
    close = Column(Float)
    volume = Column(Float)
    data_type = Column(String)  # historical/intraday
