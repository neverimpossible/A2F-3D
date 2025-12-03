import uuid


def generate_id(prefix: str) -> str:
    """Generate a short, unique identifier with a prefix."""
    return f"{prefix}_{uuid.uuid4().hex[:12]}"


