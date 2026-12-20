
use anchor_lang::prelude::*;

use crate::errors::QShieldError;
use crate::state::SignerRegistry;

#[derive(Accounts)]
pub struct RegisterSigner<'info> {
    #[account(
        init,
        payer = authority,
        space = SignerRegistry::SPACE,
        seeds = [b"registry", authority.key().as_ref()],
        bump
    )]
    pub registry: Account<'info, SignerRegistry>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(
    ctx: Context<RegisterSigner>,
    new_signer: Pubkey,
) -> Result<()> {
    require!(
        new_signer != Pubkey::default(),
        QShieldError::InvalidSigner
    );

    let registry = &mut ctx.accounts.registry;

    registry.authority = ctx.accounts.authority.key();
    registry.current_signer = new_signer;
    registry.rotation_count = 0;
    registry.active = true;
    registry.bump = ctx.bumps.registry;

    emit!(crate::SignerRegistered {
        authority: registry.authority,
        signer: new_signer,
    });

    Ok(())
}
