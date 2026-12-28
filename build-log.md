## 1. Phase I objective

Phase I establishes the on-chain foundation of QShield. It implements a Solana program that can:

1. Register an authority-controlled signer.
2. Rotate the registered signer.
3. Revoke the active signer registry.
4. Record a transaction together with its identifier and payload hash.
5. Restrict transaction recording to the currently registered signer.
6. Prevent duplicate transaction records through deterministic Program Derived Addresses (PDAs).

This phase is a key-management and transaction-integrity foundation. It does **not** make native Solana transactions post-quantum secure. Solana's native transaction authorization continues to use Ed25519. QShield records signer information and transaction commitments; post-quantum signature generation and verification are future project work.

## 2. Architecture implemented

The Phase I program uses:

- **Solana** as the blockchain runtime.
- **Rust** as the program implementation language.
- **Anchor** for account validation, instruction handling, events, and testing integration.
- **Program Derived Addresses (PDAs)** for deterministic account storage.
- **TypeScript** with Anchor's client API for integration tests.
- **Surfpool** as the local validator used by the current Anchor test setup.

There is one Solana program: `qshield`. Its instruction logic is separated into Rust modules to keep the program maintainable.

### High-level instruction flow

```text
Authority
   |
   +---- register_signer(new_signer)
   |          |
   |          +---- creates SignerRegistry PDA
   |
   +---- rotate_signer(new_signer)
   |          |
   |          +---- updates current signer
   |
   +---- revoke_signer()
   |          |
   |          +---- marks registry inactive
   |
Current signer
   |
   +---- record_transaction(transaction_id, payload_hash)
              |
              +---- validates registry is active
              +---- validates signer is current signer
              +---- creates TransactionRecord PDA
```

## 3. Development environment

The following versions were reported during setup:

| Component | Version |
|---|---:|
| Anchor CLI | `1.1.2` |
| Solana CLI / Agave | `2.3.0` |
| Rust | `1.89.0` |
| Node.js | `v22.18.0` |
| npm | `11.6.2` |
| Surfpool | `1.6.1` |
| `anchor-lang` | `1.1.2` |
| `litesvm` dev dependency | `0.10.0` |

**Compatibility note:** Anchor 1.1.2's guidance may recommend a newer Solana CLI than the installed 2.3.0. The current environment was used for the successful local test run. Re-check the compatibility matrix before upgrading tools or preparing a reproducible CI/deployment environment.

### Project directory

The working directory used during development:

```bash
cd ~/Downloads/qshield
```

The Python virtual environment was also used for the project's Python-side dependencies. It is not required to compile or test the Anchor program.

## 4. Project structure

The relevant Phase I structure is:

```text
qshield/
├── programs/
│   └── qshield/
│       └── src/
│           ├── lib.rs
│           ├── state.rs
│           ├── errors.rs
│           └── instructions/
│               ├── mod.rs
│               ├── register_signer.rs
│               ├── rotate_signer.rs
│               ├── revoke_signer.rs
│               └── record_transaction.rs
├── tests/
│   └── qshield.ts
├── target/
│   ├── idl/
│   │   └── qshield.json
│   └── types/
│       └── qshield.ts
├── Anchor.toml
├── Cargo.toml
├── package.json
├── tsconfig.json
├── requirements.txt
└── .gitignore
```

`target/idl/qshield.json` and `target/types/qshield.ts` are generated build artifacts. Rebuild the program after changing Rust instructions or account definitions so the generated IDL and TypeScript types match the current program.

The old Anchor starter `initialize` / `increment` example was removed from the active program flow. Its legacy instruction file and old counter test were moved aside rather than being used by QShield.

## 5. Program identity and Anchor configuration

The program ID synchronized into the project is:

```text
2QusvcEf1ij8kN1DZRMHmkRahSK1QaBjTLFtiJ5mXk3b
```

It is declared in `programs/qshield/src/lib.rs` and configured in `Anchor.toml`.

The relevant `Anchor.toml` configuration is:

```toml
[toolchain]

[features]
resolution = true
skip-lint = false

[programs.localnet]
qshield = "2QusvcEf1ij8kN1DZRMHmkRahSK1QaBjTLFtiJ5mXk3b"

[provider]
cluster = "localnet"
wallet = "~/.config/solana/id.json"

[scripts]
test = "npm test"

[hooks]
```

The local provider wallet is the Solana CLI wallet at `~/.config/solana/id.json`. Test accounts are generated separately by the TypeScript test suite and funded through local airdrops.

## 6. On-chain account/state design

### 6.1 `SignerRegistry`

The registry stores the authority and the current authorized signer.

| Field | Type | Purpose |
|---|---|---|
| `authority` | `Pubkey` | Account that controls registry operations |
| `current_signer` | `Pubkey` | Signer currently authorized to record transactions |
| `rotation_count` | `u64` | Number of successful signer rotations |
| `active` | `bool` | Whether transaction recording is enabled |
| `bump` | `u8` | PDA bump used to validate the registry address |

**PDA seeds:**

```text
[b"registry", authority_pubkey]
```

The authority is the payer and signer when the registry is created.

### 6.2 `TransactionRecord`

Each transaction record stores a transaction commitment and the signer that submitted it.

| Field | Type | Purpose |
|---|---|---|
| `authority` | `Pubkey` | Authority associated with the signer registry |
| `signer` | `Pubkey` | Signer that submitted the record |
| `transaction_id` | `[u8; 32]` | Unique 32-byte transaction identifier |
| `payload_hash` | `[u8; 32]` | 32-byte hash/commitment for the transaction payload |
| `recorded_at` | `i64` | On-chain timestamp when the record was created |
| `bump` | `u8` | PDA bump |

**PDA seeds:**

```text
[b"tx", registry_pubkey, transaction_id]
```

The transaction identifier is therefore unique within a particular registry. A second attempt to initialize the same transaction-record PDA fails because the account already exists.

## 7. Instructions implemented

### 7.1 `register_signer(new_signer)`

**Purpose:** Create a signer registry and establish the first authorized signer.

**Account behavior:**

- The authority signs and pays for account creation.
- The registry PDA is initialized using the authority's public key.
- The supplied signer public key is stored as `current_signer`.

**Validation and state changes:**

- Rejects the zero public key as an invalid signer.
- Sets `rotation_count` to `0`.
- Sets `active` to `true`.
- Stores the PDA bump.
- Emits `SignerRegistered`.

### 7.2 `rotate_signer(new_signer)`

**Purpose:** Replace the currently authorized signer.

**Authorization:**

- The registry is validated against its PDA seeds.
- `has_one = authority` ties the registry to the authority account.
- The authority must sign the instruction.

**Validation and state changes:**

- Rejects the zero public key.
- Rejects a replacement equal to the current signer.
- Updates `current_signer`.
- Increments `rotation_count`.
- Sets `active = true`.
- Emits `SignerRotated`.

**Important observed behavior:** Rotation after revocation reactivates the registry because the handler explicitly sets `active = true`. This behavior is covered by a test. It currently means the authority can restore transaction-recording capability by rotating to a replacement signer. Whether this should remain the intended recovery policy should be reviewed before a production release.

### 7.3 `revoke_signer()`

**Purpose:** Disable transaction recording for the registry.

**Authorization:**

- The authority must sign.
- The registry must belong to that authority.

**Validation and state changes:**

- Rejects revocation if the registry is already inactive.
- Sets `active = false`.
- Emits `SignerRevoked`.

Revocation does not delete the registry or previously created transaction records.

### 7.4 `record_transaction(transaction_id, payload_hash)`

**Purpose:** Create an immutable on-chain record associating a transaction identifier and payload hash with the current signer.

**Account and authorization behavior:**

- The signer is a transaction signer and the payer for the new record.
- The registry must be active.
- The submitted signer must equal `registry.current_signer`.
- A transaction-record PDA is initialized from the registry and transaction ID.

**Validation and state changes:**

- Rejects an inactive registry.
- Rejects a signer that is not the current signer.
- Rejects an all-zero transaction ID.
- Rejects an all-zero payload hash.
- Stores the authority, signer, transaction ID, payload hash, timestamp, and PDA bump.
- Emits `TransactionRecorded`.

**Duplicate behavior:** The record PDA is initialized with Anchor's `init` constraint. If the same registry and transaction ID are submitted again, account initialization fails because that PDA already exists. The current duplicate test checks that the second submission fails and that the original record remains intact. The failure is an account-initialization failure; it should not be assumed to surface as the custom `DuplicateTransaction` program error unless the implementation is changed to return that error explicitly.

## 8. Events

The program defines events for the main state transitions:

| Event | When emitted |
|---|---|
| `SignerRegistered` | A signer registry is created |
| `SignerRotated` | The authority changes the current signer |
| `SignerRevoked` | The authority deactivates the registry |
| `TransactionRecorded` | A transaction record is created |

Events provide an event trail for clients and indexers. They are not a replacement for reading and validating the account state.

## 9. Error definitions

The program's `errors.rs` defines the following custom error categories:

- `InvalidSigner`
- `AlreadyInitialized`
- `NoActiveSigner`
- `UnauthorizedSigner`
- `SignerAlreadyRevoked`
- `SameSigner`
- `InvalidTransactionId`
- `InvalidPayloadHash`
- `DuplicateTransaction`

Some defined variants are not necessarily emitted by the current implementation. In particular, duplicate PDA initialization currently fails through Anchor account initialization, rather than necessarily returning the custom `DuplicateTransaction` error. `AlreadyInitialized` should likewise be checked against the actual instruction paths before being described as an actively exercised error.

## 10. TypeScript integration test suite

The test file is:

```text
tests/qshield.ts
```

The test suite uses:

- `AnchorProvider`
- `Program<Qshield>`
- `Keypair`
- `PublicKey`
- `SystemProgram`
- `LAMPORTS_PER_SOL`
- Node's strict assertion library

### Test helper behavior

- `fundAccount(...)` requests a local airdrop and confirms it using a recent blockhash.
- `setupRegistry()` creates and funds an authority and signer, derives the registry PDA, and registers the signer.
- `getTransactionPda(...)` derives the transaction-record PDA from the registry and 32-byte transaction ID.
- `expectFailure(...)` checks that an instruction fails and can check an expected error name in the returned error/log text.

### Anchor account-resolution issue and fix

The `record_transaction` instruction validates the registry PDA using a seed that reads `registry.authority` from the registry account itself. Anchor's TypeScript client could not automatically resolve that account because it needed the account data to derive the address while also needing the address to fetch the account data. This produced:

```text
Reached maximum depth for account resolution.
Unresolved accounts: registry, transactionRecord
```

The test calls were corrected to use `.accountsPartial(...)` and explicitly provide the known addresses:

- `registry`
- `transactionRecord`
- `signer`
- `systemProgram`

This avoids relying on automatic account resolution for those accounts. The registry and transaction-record PDAs are derived in the test helper using the same seeds as the Rust program.

## 11. Test coverage and reported result

The user confirmed that the corrected TypeScript test suite passed.

| # | Test | Expected result |
|---:|---|---|
| 1 | Registers a signer successfully | Registry is created with correct authority and signer; rotation count is zero; active is true |
| 2 | Rotates the current signer successfully | Current signer changes; rotation count increments |
| 3 | Revokes the current signer successfully | Registry becomes inactive |
| 4 | Records a transaction successfully | Record PDA is created with the expected signer, authority, ID, hash, and timestamp |
| 5 | Rejects an unauthorized signer | Instruction fails and no transaction record is created |
| 6 | Rejects a duplicate transaction ID | Second creation fails; original record remains |
| 7 | Rejects a revoked signer | Instruction fails and no transaction record is created |
| 8 | Reactivates registry when authority rotates after revocation | Registry becomes active with the replacement signer |

**Reported result: 8 tests passed.**

The test result is based on the successful run reported during this project conversation. Preserve the actual terminal output in the repository or project notes if a formal evidence trail is required.

## 12. Commands used in the build and verification workflow

Run commands from the project root:

```bash
cd ~/Downloads/qshield
```

### Check TypeScript test compilation

```bash
npx tsc --noEmit
```

This checks TypeScript types without emitting compiled JavaScript.

### Build the Anchor program and regenerate IDL/types

```bash
anchor build
```

Run this after changing Rust program code, account definitions, instruction arguments, or events.

### Run the integration test suite

```bash
anchor test
```

The configured test script runs:

```bash
npm test
```

which expands to:

```bash
ts-mocha -p ./tsconfig.json -t 1000000 tests/**/*.ts
```

Run one build/test process at a time. Avoid suspending builds with `Ctrl+Z`; if a command appears stuck, inspect its output and process state before starting another build.

## 13. Current security properties

The current implementation provides the following baseline protections:

- Registry operations are authority-controlled.
- Registry addresses are deterministic and validated as PDAs.
- Only the current registered signer can record a transaction.
- An inactive registry cannot record transactions.
- Zero signer keys, zero transaction IDs, and zero payload hashes are rejected.
- Transaction records are uniquely addressed by registry plus transaction ID.
- Repeated creation of the same transaction-record PDA fails.
- Rotation count tracks successful signer rotations.
- Existing transaction records are not removed by signer revocation.

These are the properties covered by the implemented logic and the current tests. They are not a complete security audit or a guarantee that the program is production-ready.

## 14. Known limitations and decisions still required

1. **No post-quantum signatures on-chain yet.** The program does not verify ML-DSA, SLH-DSA, or another post-quantum signature.
2. **Native Solana transaction signatures remain Ed25519.** QShield's current registry does not replace Solana's transaction authorization mechanism.
3. **No Python verification service yet.** The Python/PQC component belongs to later phases.
4. **No React frontend yet.** Wallet connection and user-facing workflows belong to Phase 1.5.
5. **Rotation reactivates a revoked registry.** This is implemented and tested, but the intended recovery policy should be explicitly approved.
6. **Custom duplicate error is not currently guaranteed.** Duplicate PDA initialization currently fails through Anchor's account initialization path.
7. **No explicit registry close/recovery flow.** Account closure, lost-authority recovery, and authority migration are not implemented.
8. **No production deployment.** The successful tests are local development tests, not a Devnet deployment or production security review.
9. **No formal invariant/fuzz testing yet.** The eight integration tests are a useful baseline, not exhaustive coverage.
10. **No rate limits or economic controls.** The program does not implement application-level quotas or fee policies beyond Solana account rent and transaction fees.

## 15. Recommended Phase I follow-up checks

Before treating Phase I as frozen:

- [ ] Review whether rotation should reactivate a revoked registry or whether recovery should be a separate instruction.
- [ ] Decide whether to return the custom `DuplicateTransaction` error explicitly.
- [ ] Add tests for zero signer, same-signer rotation, zero transaction ID, zero payload hash, repeated revocation, and unauthorized authority.
- [ ] Add tests for multiple independent authorities and registry isolation.
- [ ] Add tests confirming old transaction records remain readable after rotation and revocation.
- [ ] Review account space calculations and serialization sizes in the Rust state definitions.
- [ ] Review signer and authority assumptions, account constraints, and event fields.
- [ ] Save the complete successful `anchor test` output as test evidence.
- [ ] Commit the Phase I source and build log to version control.

## 16. Phase I completion summary

Phase I has established the QShield Solana program foundation:

- A single modular Anchor program.
- An authority-controlled signer registry.
- Signer rotation and revocation.
- Transaction commitment recording.
- PDA-based deterministic account storage.
- Event emission for core state changes.
- A TypeScript integration suite covering eight successful and negative-path scenarios.
- A corrected test approach for explicit PDA account resolution.

**Phase I status: complete for the current learning-project milestone, with the limitations and follow-up checks above still open.**

## 17. What comes next

The next planned milestone is **Phase 1.5 — React frontend**, before moving into the quantum-computing and post-quantum cryptography learning phases.

The frontend milestone will connect a Solana wallet, display the signer registry, and provide user interfaces for signer registration, rotation, revocation, and transaction recording. The UI must reflect the actual on-chain behavior and must not imply that native Solana signatures have become post-quantum secure.

---

*Document note: This log records the implementation and decisions established during the Phase I development conversation. Before publishing it as formal project documentation, compare it with the current checked-out source files and preserve the actual build/test terminal output.*
'''
 