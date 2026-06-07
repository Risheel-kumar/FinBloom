import json
from router import FinBloomRouter
from utils.logger import Logger

# Load config
with open("config.json", "r") as f:
    config = json.load(f)

# Initialize router
agent = FinBloomRouter(config)

print("🔹 FinBloom Agent is ready.")
print("Type 'exit' to stop.\n")

while True:
    user_input = input("💬 You: ")
    if user_input.lower() in ["exit", "quit"]:
        print("👋 Exiting FinBloom Agent.")
        break

    Logger.log(f"Received query: {user_input}")
    response = agent.process_query(user_input)
    print(f"\n🤖 FinBloom: {response}\n")
