import {
  AnchorProvider,
  Program,
  setProvider
} from "@anchor-lang/core";

import {
  Keypair,
  PublicKey,
  SystemProgram,
  LAMPORTS_PER_SOL
} from "@solana/web3.js";

import { strict as assert } from "assert";

import type { Qshield } from "../target/types/qshield";

const idl = require("../target/idl/qshield.json") as Qshield;

describe("QShield", () => {

  const provider = AnchorProvider.env();

  setProvider(provider);

  const program = new Program<Qshield>(idl, provider);

  // Fund a new keypair using the local validator.
  async function fundAccount(publicKey: PublicKey) {
    const signature =
      await provider.connection.requestAirdrop(
        publicKey,
        2 * LAMPORTS_PER_SOL
      );

    const latestBlockhash =
      await provider.connection.getLatestBlockhash();

    await provider.connection.confirmTransaction(
      {
        signature,
        ...latestBlockhash
      },
      "confirmed"
    );
  }

  // Create an authority and register its initial signer.
  async function setupRegistry() {
    const authority = Keypair.generate();
    const signer = Keypair.generate();

    await fundAccount(authority.publicKey);
    await fundAccount(signer.publicKey);

    const [registry] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("registry"),
        authority.publicKey.toBuffer()
      ],
      program.programId
    );

    await program.methods
      .registerSigner(signer.publicKey)
      .accounts({
        authority: authority.publicKey
      })
      .signers([authority])
      .rpc();

    return {
      authority,
      signer,
      registry
    };
  }

  // Derive the PDA for a transaction record.
  function getTransactionPda(
    registry: PublicKey,
    transactionId: Buffer
  ): PublicKey {
    const [transactionRecord] =
      PublicKey.findProgramAddressSync(
        [
          Buffer.from("tx"),
          registry.toBuffer(),
          transactionId
        ],
        program.programId
      );

    return transactionRecord;
  }

  // Verify that an instruction fails.
  async function expectFailure(
    promise: Promise<unknown>,
    expectedError?: string
  ) {
    let caughtError: any;

    try {
      await promise;
    } catch (error) {
      caughtError = error;
    }

    assert.ok(
      caughtError,
      "Expected the instruction to fail."
    );

    if (expectedError) {
      const details = [
        caughtError.message ?? "",
        ...(caughtError.logs ?? [])
      ].join("\n");

      assert.ok(
        details.toLowerCase().includes(expectedError.toLowerCase()),
        `Expected error "${expectedError}". Actual error:\n${details}`
      );
    }
  }

  // --------------------------------------------------
  // TEST 1: Register a signer
  // --------------------------------------------------

  it("registers a signer successfully", async () => {

    const authority = Keypair.generate();
    const signer = Keypair.generate();

    await fundAccount(authority.publicKey);

    const [registry] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("registry"),
        authority.publicKey.toBuffer()
      ],
      program.programId
    );

    await program.methods
      .registerSigner(signer.publicKey)
      .accounts({
        authority: authority.publicKey
      })
      .signers([authority])
      .rpc();

    const account =
      await program.account.signerRegistry.fetch(registry);

    assert.ok(account.authority.equals(authority.publicKey));
    assert.ok(account.currentSigner.equals(signer.publicKey));

    assert.equal(account.rotationCount.toNumber(), 0);
    assert.equal(account.active, true);
  });

  // --------------------------------------------------
  // TEST 2: Rotate a signer
  // --------------------------------------------------

  it("rotates the current signer successfully", async () => {

    const { authority, signer, registry } =
      await setupRegistry();

    const newSigner = Keypair.generate();

    await program.methods
      .rotateSigner(newSigner.publicKey)
      .accounts({
        authority: authority.publicKey
      })
      .signers([authority])
      .rpc();

    const account =
      await program.account.signerRegistry.fetch(registry);

    assert.ok(account.currentSigner.equals(newSigner.publicKey));

    assert.equal(account.rotationCount.toNumber(), 1);
    assert.equal(account.active, true);

    assert.ok(!account.currentSigner.equals(signer.publicKey));
  });

  // --------------------------------------------------
  // TEST 3: Revoke a signer
  // --------------------------------------------------

  it("revokes the current signer successfully", async () => {

    const { authority, registry } =
      await setupRegistry();

    await program.methods
      .revokeSigner()
      .accounts({
        authority: authority.publicKey
      })
      .signers([authority])
      .rpc();

    const account =
      await program.account.signerRegistry.fetch(registry);

    assert.equal(account.active, false);
  });

  // --------------------------------------------------
  // TEST 4: Record a transaction
  // --------------------------------------------------

  it("records a transaction successfully", async () => {

    const { signer, registry } =
      await setupRegistry();

    const transactionId = Buffer.alloc(32, 1);
    const payloadHash = Buffer.alloc(32, 2);

    const transactionRecord =
      getTransactionPda(registry, transactionId);

    await program.methods
      .recordTransaction(
        Array.from(transactionId),
        Array.from(payloadHash)
      )
      .accountsPartial({
        registry,
        transactionRecord,
        signer: signer.publicKey,
        systemProgram: SystemProgram.programId
      })
      .signers([signer])
      .rpc();

    const record =
      await program.account.transactionRecord.fetch(
        transactionRecord
      );

    assert.ok(record.signer.equals(signer.publicKey));

    assert.ok(
      record.authority.equals(
        (await program.account.signerRegistry.fetch(registry)).authority
      )
    );

    assert.deepEqual(
      Array.from(record.transactionId),
      Array.from(transactionId)
    );

    assert.deepEqual(
      Array.from(record.payloadHash),
      Array.from(payloadHash)
    );

    assert.ok(record.recordedAt.toNumber() > 0);
  });

  // --------------------------------------------------
  // TEST 5: Reject an unauthorized signer
  // --------------------------------------------------

  it("rejects an unauthorized signer", async () => {

    const { registry } = await setupRegistry();

    const unauthorizedSigner = Keypair.generate();

    await fundAccount(unauthorizedSigner.publicKey);

    const transactionId = Buffer.alloc(32, 3);
    const payloadHash = Buffer.alloc(32, 4);

    const transactionRecord =
      getTransactionPda(registry, transactionId);

    await expectFailure(
      program.methods
        .recordTransaction(
          Array.from(transactionId),
          Array.from(payloadHash)
        )
        .accountsPartial({
          registry,
          transactionRecord,
          signer: unauthorizedSigner.publicKey,
          systemProgram: SystemProgram.programId
        })
        .signers([unauthorizedSigner])
        .rpc(),

      "UnauthorizedSigner"
    );

    // A failed transaction must not leave a record behind.
    const account =
      await provider.connection.getAccountInfo(
        transactionRecord
      );

    assert.equal(account, null);
  });

  // --------------------------------------------------
  // TEST 6: Reject a duplicate transaction
  // --------------------------------------------------

  it("rejects a duplicate transaction ID", async () => {

    const { signer, registry } =
      await setupRegistry();

    const transactionId = Buffer.alloc(32, 5);
    const payloadHash = Buffer.alloc(32, 6);

    const transactionRecord =
      getTransactionPda(registry, transactionId);

    // First transaction recording should succeed.
    await program.methods
      .recordTransaction(
        Array.from(transactionId),
        Array.from(payloadHash)
      )
      .accountsPartial({
        registry,
        transactionRecord,
        signer: signer.publicKey,
        systemProgram: SystemProgram.programId
      })
      .signers([signer])
      .rpc();

    // The same transaction ID must not be recorded again.
    await expectFailure(
      program.methods
        .recordTransaction(
          Array.from(transactionId),
          Array.from(payloadHash)
        )
        .accountsPartial({
          registry,
          transactionRecord,
          signer: signer.publicKey,
          systemProgram: SystemProgram.programId
        })
        .signers([signer])
        .rpc()
    );

    // Confirm that the original record still exists.
    const record =
      await program.account.transactionRecord.fetch(
        transactionRecord
      );

    assert.deepEqual(
      Array.from(record.payloadHash),
      Array.from(payloadHash)
    );
  });

  // --------------------------------------------------
  // TEST 7: Reject a revoked signer
  // --------------------------------------------------

  it("rejects a revoked signer", async () => {

    const { authority, signer, registry } =
      await setupRegistry();

    // Revoke the current signer.
    await program.methods
      .revokeSigner()
      .accounts({
        authority: authority.publicKey
      })
      .signers([authority])
      .rpc();

    const transactionId = Buffer.alloc(32, 7);
    const payloadHash = Buffer.alloc(32, 8);

    const transactionRecord =
      getTransactionPda(registry, transactionId);

    // The previously authorized signer must now fail.
    await expectFailure(
      program.methods
        .recordTransaction(
          Array.from(transactionId),
          Array.from(payloadHash)
        )
        .accountsPartial({
          registry,
          transactionRecord,
          signer: signer.publicKey,
          systemProgram: SystemProgram.programId
        })
        .signers([signer])
        .rpc(),

      "NoActiveSigner"
    );

    // Ensure no transaction record was created.
    const account =
      await provider.connection.getAccountInfo(
        transactionRecord
      );

    assert.equal(account, null);
  });

  // --------------------------------------------------
  // ADDITIONAL SECURITY TEST:
  // Rotation after revocation
  // --------------------------------------------------

  it("reactivates the registry when the authority rotates after revocation", async () => {

    const { authority, registry } =
      await setupRegistry();

    await program.methods
      .revokeSigner()
      .accounts({
        authority: authority.publicKey
      })
      .signers([authority])
      .rpc();

    const replacementSigner = Keypair.generate();

    await program.methods
      .rotateSigner(replacementSigner.publicKey)
      .accounts({
        authority: authority.publicKey
      })
      .signers([authority])
      .rpc();

    const account =
      await program.account.signerRegistry.fetch(registry);

    assert.equal(account.active, true);

    assert.ok(
      account.currentSigner.equals(
        replacementSigner.publicKey
      )
    );
  });

});
