from app.db import engine, Base

def init_db():
    print("[DB] Recreating tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    print("[DB] Tables recreated successfully.")
