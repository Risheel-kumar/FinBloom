class ResponseHandler:
    @staticmethod
    def format_response(raw_text: str) -> str:
        return raw_text.strip().replace("\n\n", "\n")
