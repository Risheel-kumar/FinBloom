# prompt_constructor.py
def build_prompt(user_query: str,
                 fetched_data: str,
                 company: str = None,
                 context_memory: str = None,
                 query_type: str = None) -> str:
    """
    Build a compact, evidence-focused prompt for Gemini.
    Keep the prompt focused: present computed structured-insights first,
    then news excerpt, then the user's question + explicit instructions.
    """

    parts = []
    parts.append("You are FinBloom — an expert financial research assistant. Use local factual data when available, otherwise use your financial knowledge up to 2023.")
    if context_memory:
        parts.append(f"Conversation context: {context_memory}")
    elif company:
        parts.append(f"Company: {company}")

    parts.append("\n=== Local Evidence (structured + unstructured) ===")
    # fetched_data is expected to be a compact hybrid context block
    if fetched_data:
        parts.append(fetched_data.strip()[:8000])  # truncate for safety
    else:
        parts.append("No local evidence available.")

    parts.append("\nUser Question:")
    parts.append(user_query.strip())
    parts.append("")

    # Task instructions
    parts.append("Task:")
    parts.append("1) Use the local evidence above first. If additional fundamentals (EPS) are missing, you may fetch them using your knowledge.")
    parts.append("2) Compute requested metrics precisely (e.g., P/E = price / EPS). Show the calculation steps.")
    parts.append("3) Provide a concise investment-style answer (1 paragraph) and 3 bullet points: Key Insight, Risk, Actionable Suggestion.")
    parts.append("4) If data is missing and cannot be fetched, clearly state what is missing and how the user can provide it.")
    parts.append("")
    parts.append("Return a short human-readable answer. Do not invent numeric data without stating uncertainty.")

    prompt = "\n".join(parts)
    return prompt
