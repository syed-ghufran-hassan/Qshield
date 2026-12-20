
use anchor_lang::prelude::*;

/// Stores the current signer associated with an identity.
#[account]
pub struct SignerRegistry {
    pub authority: Pubkey,
    pub current_signer: Pubkey,
    pub rotation_count: u64,
    pub active: bool,
    pub bump: u8,
}

impl SignerRegistry {
    pub const SPACE: usize = 8 + 32 + 32 + 8 + 1 + 1;
}

/// Stores an authorized transaction record.
#[account]
pub struct TransactionRecord {
    pub authority: Pubkey,
    pub signer: Pubkey,
    pub transaction_id: [u8; 32],
    pub payload_hash: [u8; 32],
    pub recorded_at: i64,
    pub bump: u8,
}

impl TransactionRecord {
    pub const SPACE: usize = 8 + 32 + 32 + 32 + 32 + 8 + 1;
}
