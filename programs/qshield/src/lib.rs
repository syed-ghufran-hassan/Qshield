
use anchor_lang::prelude::*;

pub mod errors;
pub mod instructions;
pub mod state;

use instructions::*;

declare_id!("2QusvcEf1ij8kN1DZRMHmkRahSK1QaBjTLFtiJ5mXk3b");

#[program]
pub mod qshield {
    use super::*;

    pub fn register_signer(
        ctx: Context<RegisterSigner>,
        new_signer: Pubkey,
    ) -> Result<()> {
        instructions::register_signer::handler(ctx, new_signer)
    }

    pub fn rotate_signer(
        ctx: Context<RotateSigner>,
        new_signer: Pubkey,
    ) -> Result<()> {
        instructions::rotate_signer::handler(ctx, new_signer)
    }

    pub fn revoke_signer(
        ctx: Context<RevokeSigner>,
    ) -> Result<()> {
        instructions::revoke_signer::handler(ctx)
    }

    pub fn record_transaction(
        ctx: Context<RecordTransaction>,
        transaction_id: [u8; 32],
        payload_hash: [u8; 32],
    ) -> Result<()> {
        instructions::record_transaction::handler(
            ctx,
            transaction_id,
            payload_hash,
        )
    }
}

#[event]
pub struct SignerRegistered {
    pub authority: Pubkey,
    pub signer: Pubkey,
}

#[event]
pub struct SignerRotated {
    pub authority: Pubkey,
    pub old_signer: Pubkey,
    pub new_signer: Pubkey,
    pub rotation_count: u64,
}

#[event]
pub struct SignerRevoked {
    pub authority: Pubkey,
    pub signer: Pubkey,
}

#[event]
pub struct TransactionRecorded {
    pub authority: Pubkey,
    pub signer: Pubkey,
    pub transaction_id: [u8; 32],
    pub payload_hash: [u8; 32],
    pub timestamp: i64,
}
