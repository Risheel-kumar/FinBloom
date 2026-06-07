import datetime

class Logger:
    @staticmethod
    def log(message: str):
        time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{time}] {message}")
