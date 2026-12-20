
use anchor_lang::prelude::*;

use crate::errors::QShieldError;
use crate::state::{SignerRegistry, TransactionRecord};

#[derive(Accounts)]
#[instruction(transaction_id: [u8; 32])]
pub struct RecordTransaction<'info> {
    #[account(
        seeds = [b"registry", registry.authority.as_ref()],
        bump = registry.bump
    )]
    pub registry: Account<'info, SignerRegistry>,

    #[account(
        init,
        payer = signer,
        space = TransactionRecord::SPACE,
        seeds = [
            b"tx",
            registry.key().as_ref(),
            &transaction_id
        ],
        bump
    )]
    pub transaction_record: Account<'info, TransactionRecord>,

    #[account(mut)]
    pub signer: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(
    ctx: Context<RecordTransaction>,
    transaction_id: [u8; 32],
    payload_hash: [u8; 32],
) -> Result<()> {
    let registry = &ctx.accounts.registry;

    require!(registry.active, QShieldError::NoActiveSigner);

    require!(
        registry.current_signer == ctx.accounts.signer.key(),
        QShieldError::UnauthorizedSigner
    );

    require!(
        transaction_id != [0u8; 32],
        QShieldError::InvalidTransactionId
    );

    require!(
        payload_hash != [0u8; 32],
        QShieldError::InvalidPayloadHash
    );

    let timestamp = Clock::get()?.unix_timestamp;

    let record = &mut ctx.accounts.transaction_record;

    record.authority = registry.authority;
    record.signer = ctx.accounts.signer.key();
    record.transaction_id = transaction_id;
    record.payload_hash = payload_hash;
    record.recorded_at = timestamp;
    record.bump = ctx.bumps.transaction_record;

    emit!(crate::TransactionRecorded {
        authority: registry.authority,
        signer: ctx.accounts.signer.key(),
        transaction_id,
        payload_hash,
        timestamp,
    });

    Ok(())
}
