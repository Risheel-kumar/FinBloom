import os
from datetime import datetime

# ✅ Store inside data/unstructured/
DATA_DIR = os.path.join(r"D:\projects\FinBloom\Project\finbloom_data_module_Final\data\unstructured", "unstructured")
os.makedirs(DATA_DIR, exist_ok=True)

def save_article(article):
    """Save each finance article as a text file with metadata and full text."""
    timestamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    safe_title = "".join(c if c.isalnum() or c in " -" else "_" for c in article['title'])[:60]
    filename = f"finance_{timestamp}_{safe_title}.txt"
    path = os.path.join(DATA_DIR, filename)

    content = f"""# {article['title']}

**URL:** {article['url']}  
**Published:** {article['published']}  
**Source:** {article['source']}  

---

{article['text']}
"""

    with open(path, "w", encoding="utf-8") as f:
        f.write(content)

    print(f"[Saved ] {filename}")
