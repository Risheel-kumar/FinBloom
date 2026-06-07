import os
from dotenv import load_dotenv
import google.generativeai as genai

class GeminiConnector:
    def __init__(self, model_name: str):
        load_dotenv()
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise ValueError("GEMINI_API_KEY not found in .env file.")

        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel(model_name)

    def get_response(self, prompt: str) -> str:
        response = self.model.generate_content(prompt)
        return response.text.strip()
