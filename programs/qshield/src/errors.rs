
use anchor_lang::prelude::*;

#[error_code]
pub enum QShieldError {
    #[msg("Signer public key cannot be zero.")]
    InvalidSigner,

    #[msg("Signer registry is already initialized.")]
    AlreadyInitialized,

    #[msg("No active signer exists.")]
    NoActiveSigner,

    #[msg("The signer is not authorized.")]
    UnauthorizedSigner,

    #[msg("The signer is already revoked.")]
    SignerAlreadyRevoked,

    #[msg("New signer must differ from the current signer.")]
    SameSigner,

    #[msg("Transaction ID cannot be zero.")]
    InvalidTransactionId,

    #[msg("Payload hash cannot be zero.")]
    InvalidPayloadHash,

    #[msg("Transaction has already been recorded.")]
    DuplicateTransaction,
}
