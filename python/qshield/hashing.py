
import hashlib

def sha256_hash(message: str) -> str:
    """Return the SHA-256 hash of a string."""
    return hashlib.sha256(
        message.encode("utf-8")
    ).hexdigest()