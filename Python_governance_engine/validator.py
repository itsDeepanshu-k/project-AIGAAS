def validate_input(question: str, context: str):
    if not question or not isinstance(question, str):
        raise ValueError("Invalid or empty question")

    if not context or not isinstance(context, str):
        raise ValueError("Invalid or empty context")

    if len(question) > 500:
        raise ValueError("Question too long")

    if len(context) > 5000:
        raise ValueError("Context too long")
