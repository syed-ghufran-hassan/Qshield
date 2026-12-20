
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec, ed25519
from cryptography.hazmat.primitives.asymmetric.utils import (
    decode_dss_signature,
)
from cryptography.exceptions import InvalidSignature

def generate_ecdsa_key():
    return ec.generate_private_key(ec.SECP256K1())

def ecdsa_sign(private_key, message: bytes) -> bytes:
    return private_key.sign(
        message,
        ec.ECDSA(hashes.SHA256())
    )

def ecdsa_verify(public_key, message: bytes, signature: bytes) -> bool:
    try:
        public_key.verify(
            signature,
            message,
            ec.ECDSA(hashes.SHA256())
        )
        return True
    except InvalidSignature:
        return False

def generate_ed25519_key():
    return ed25519.Ed25519PrivateKey.generate()

def ed25519_sign(private_key, message: bytes) -> bytes:
    return private_key.sign(message)

def ed25519_verify(public_key, message: bytes, signature: bytes) -> bool:
    try:
        public_key.verify(signature, message)
        return True
    except InvalidSignature:
        return False