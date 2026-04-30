import json
import os
from datetime import datetime

MEMORY_FILE = "chat_memory.json"


class MemoryManager:
    def __init__(self, file_path=MEMORY_FILE):
        self.file_path = file_path
        self.memory = self.load_memory()

    def load_memory(self):
        if os.path.exists(self.file_path):
            with open(self.file_path, "r", encoding="utf-8") as f:
                return json.load(f)
        return []

    def save_memory(self):
        with open(self.file_path, "w", encoding="utf-8") as f:
            json.dump(self.memory, f, indent=4, ensure_ascii=False)

    def add_interaction(self, user_input, bot_response):
        self.memory.append({
            "timestamp": datetime.now().isoformat(),
            "user": user_input,
            "assistant": bot_response
        })
        self.save_memory()