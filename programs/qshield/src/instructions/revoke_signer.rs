
use anchor_lang::prelude::*;

use crate::errors::QShieldError;
use crate::state::SignerRegistry;

#[derive(Accounts)]
pub struct RevokeSigner<'info> {
    #[account(
        mut,
        seeds = [b"registry", authority.key().as_ref()],
        bump = registry.bump,
        has_one = authority
    )]
    pub registry: Account<'info, SignerRegistry>,

    pub authority: Signer<'info>,
}

pub fn handler(ctx: Context<RevokeSigner>) -> Result<()> {
    let registry = &mut ctx.accounts.registry;

    require!(registry.active, QShieldError::SignerAlreadyRevoked);

    registry.active = false;

    emit!(crate::SignerRevoked {
        authority: registry.authority,
        signer: registry.current_signer,
    });

    Ok(())
}
