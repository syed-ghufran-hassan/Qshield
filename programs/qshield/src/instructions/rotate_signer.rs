
use anchor_lang::prelude::*;

use crate::errors::QShieldError;
use crate::state::SignerRegistry;

#[derive(Accounts)]
pub struct RotateSigner<'info> {
    #[account(
        mut,
        seeds = [b"registry", authority.key().as_ref()],
        bump = registry.bump,
        has_one = authority
    )]
    pub registry: Account<'info, SignerRegistry>,

    pub authority: Signer<'info>,
}

pub fn handler(
    ctx: Context<RotateSigner>,
    new_signer: Pubkey,
) -> Result<()> {
    let registry = &mut ctx.accounts.registry;

   

    require!(
        new_signer != Pubkey::default(),
        QShieldError::InvalidSigner
    );

    require!(
        new_signer != registry.current_signer,
        QShieldError::SameSigner
    );

    let old_signer = registry.current_signer;

    registry.current_signer = new_signer;
    registry.rotation_count += 1;
    registry.active = true;

    emit!(crate::SignerRotated {
        authority: registry.authority,
        old_signer,
        new_signer,
        rotation_count: registry.rotation_count,
    });

    Ok(())
}
