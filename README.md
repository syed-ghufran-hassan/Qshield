# ⚛️ QShield

### Exploring Quantum-Resistant Security for Blockchain Applications

QShield is an open-source blockchain security research project exploring how existing blockchain applications can prepare for the post-quantum cryptography era.

The project combines **Solana, Rust, Anchor, Python, and Qiskit** to explore signer management, transaction integrity, quantum computing, and post-quantum cryptographic techniques.

The long-term objective is to investigate how classical and post-quantum cryptography can work together in blockchain applications.

> **Current status:** Phase I completed. Phase 1.5 frontend development in progress.
>
> **Deployment:** Successfully deployed to Solana Devnet.
>
> **Frontend:** React + Vite with successful Solflare wallet connection and on-chain signer registration.

---

## 🎯 Project Objectives

- Understand the potential impact of quantum computing on current cryptographic systems.
- Explore classical public-key cryptography and its limitations.
- Learn quantum computing fundamentals using Qiskit.
- Study NIST-standardized post-quantum cryptographic algorithms.
- Implement signer registration, rotation, and revocation.
- Explore hybrid classical and post-quantum key management.
- Investigate how post-quantum verification could integrate with blockchain applications.

---

## 🏗️ Technology Stack

| Technology | Purpose | Status |
|---|---|---|
| Solana | Blockchain infrastructure | Implemented |
| Rust | On-chain program development | Implemented |
| Anchor | Solana program framework | Implemented |
| TypeScript | Integration testing and client interaction | Implemented |
| React + Vite | Frontend dashboard | In progress |
| Solflare | Solana wallet integration | Connected |
| Python | Cryptographic backend | Planned |
| Qiskit | Quantum computing experiments | Planned |
| ML-DSA | Post-quantum signature research | Planned |
| SLH-DSA | Hash-based signature research | Planned |

---

## 📌 Phase I — Solana + Rust + Anchor

Phase I established the Solana program foundation.

### Implemented Features

**1. Signer Registration**
- Register an authorized signer.
- Create a deterministic signer registry PDA.
- Associate the registry with an authority.

**2. Signer Rotation**
- Replace the currently registered signer.
- Track the number of successful rotations.
- Allow the authority to update signer information.

**3. Signer Revocation**
- Deactivate the signer registry.
- Prevent transaction recording while the registry is inactive.

**4. Transaction Recording**
- Record a unique transaction identifier.
- Store a 32-byte payload hash.
- Associate each record with its signer and authority.
- Store the on-chain recording timestamp.

**5. Program Derived Addresses (PDAs)**

QShield uses deterministic Solana addresses for:
- Signer registries.
- Transaction records.

### Security Checks

The program validates:
- Authorized signer access.
- Active registry status.
- Non-zero signer public keys.
- Non-zero transaction identifiers.
- Non-zero payload hashes.
- Duplicate transaction record prevention.

---

## 🧪 Phase I Testing

Phase I includes eight TypeScript integration tests.

| # | Test | Status |
|---|---|---|
| 1 | Register signer | ✅ Passed |
| 2 | Rotate signer | ✅ Passed |
| 3 | Revoke signer | ✅ Passed |
| 4 | Record transaction | ✅ Passed |
| 5 | Reject unauthorized signer | ✅ Passed |
| 6 | Reject duplicate transaction | ✅ Passed |
| 7 | Reject revoked signer | ✅ Passed |
| 8 | Test registry reactivation after rotation | ✅ Passed |

**Result: 8 integration tests passed.**

These tests provide a baseline for the implemented program logic; they are not a complete security audit.

---

## 🚀 Solana Devnet Deployment

QShield has been successfully deployed to Solana Devnet.

| Property | Value |
|---|---|
| Program Name | QShield |
| Program ID | `2QusvcEf1ij8kN1DZRMHmkRahSK1QaBjTLFtiJ5mXk3b` |
| Network | Solana Devnet |
| Framework | Anchor |
| Language | Rust |
| Deployment Status | ✅ Successful |
| Upgrade Authority | Retained |

**View the deployed program:**

[QShield on Solana Explorer](https://explorer.solana.com/address/2QusvcEf1ij8kN1DZRMHmkRahSK1QaBjTLFtiJ5mXk3b?cluster=devnet)

---

## 🖥️ Phase 1.5 — React Frontend

The frontend connects the QShield Solana program to a user-facing dashboard.

### Implemented So Far

- React + Vite + TypeScript setup.
- Solana wallet adapter integration.
- Solflare wallet connection.
- Solana Devnet connection.
- QShield IDL integration.
- Signer registry PDA derivation.
- On-chain registry account fetching.
- Signer registration through the frontend.
- Transaction confirmation and status display.

### Successful Frontend Registration

The first signer registry was successfully created through the frontend.

| Property | Result |
|---|---|
| Wallet | Solflare |
| Network | Solana Devnet |
| Registry Status | Found |
| Registry PDA | `5JseHqCZX6RJdp6zrkVWL8ot19sb5PnxPqVHqmDAhdxY` |
| Authority | Connected Solflare wallet |
| Current Signer | Connected Solflare wallet |
| Active | Yes |
| Rotation Count | 0 |

This confirms that the frontend can connect to the deployed program, submit a wallet-signed registration transaction, and fetch the resulting on-chain registry.

### Remaining Frontend Work

- [ ] Implement signer rotation interface.
- [ ] Implement signer revocation interface.
- [ ] Implement transaction recording interface.
- [ ] Display transaction records.
- [ ] Add transaction history.
- [ ] Improve dashboard status and error handling.
- [ ] Test all frontend operations on Devnet.

---

## 📂 Project Structure

```text
qshield/
│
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
│
├── tests/
│   └── qshield.ts
│
├── frontend/
│   ├── src/
│   │   ├── idl/
│   │   │   ├── qshield.json
│   │   │   └── qshield.ts
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── main.tsx
│   │   ├── index.css
│   │   └── polyfills.ts
│   ├── package.json
│   └── vite.config.ts
│
├── python/
│   ├── qshield/
│   └── tests/
│
├── target/
│   ├── idl/
│   └── types/
│
├── Anchor.toml
├── Cargo.toml
├── package.json
├── tsconfig.json
├── requirements.txt
├── BUILD_LOG_PHASE_I.md
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

Install the following tools:

- Rust
- Solana CLI
- Anchor CLI
- Node.js and npm

### Development Environment

| Tool | Version |
|---|---|
| Rust | 1.89.0 |
| Solana CLI | 2.3.0 |
| Anchor CLI | 1.2.2 |
| Node.js | 22.18.0 |
| npm | 11.6.2 |

### 1. Clone the Repository

```bash
git clone https://github.com/syed-ghufran-hassan/Qshield.git

cd Qshield
```

### 2. Install Root Dependencies

```bash
npm install
```

### 3. Build the Solana Program

```bash
anchor build --arch v3
```

### 4. Run TypeScript Checks

```bash
npx tsc --noEmit
```

### 5. Run Integration Tests

```bash
anchor test
```

The Anchor test configuration uses Surfpool for the local development environment.

### 6. Run the Frontend

```bash
cd frontend

npm install

npm run dev
```

Open the local URL displayed by Vite.

Connect Solflare and switch to **Solana Devnet**.

---

## 🔑 Program Information

| Property | Value |
|---|---|
| Program Name | QShield |
| Program ID | `2QusvcEf1ij8kN1DZRMHmkRahSK1QaBjTLFtiJ5mXk3b` |
| Blockchain | Solana |
| Framework | Anchor |
| Language | Rust |
| Deployment Network | Devnet |
| Frontend | React + Vite |
| Wallet | Solflare |

---

## 🗺️ Development Roadmap

### Phase I — Solana + Rust + Anchor ✅

- [x] Create the Solana program.
- [x] Implement signer registration.
- [x] Implement signer rotation.
- [x] Implement signer revocation.
- [x] Implement transaction recording.
- [x] Implement PDA-based account storage.
- [x] Create integration tests.
- [x] Pass all eight integration tests.
- [x] Document Phase I implementation.
- [x] Deploy program to Solana Devnet.

### Phase 1.5 — React Frontend 🚧

- [x] Set up React + Vite + TypeScript.
- [x] Integrate Solana wallet adapter.
- [x] Connect Solflare wallet.
- [x] Connect frontend to QShield Devnet program.
- [x] Derive signer registry PDA.
- [x] Fetch on-chain registry information.
- [x] Implement signer registration.
- [ ] Implement signer rotation interface.
- [ ] Implement signer revocation interface.
- [ ] Implement transaction recording interface.
- [ ] Display transaction records and history.
- [ ] Complete frontend Devnet testing.

### Phase II — Quantum Computing

- [ ] Set up Qiskit.
- [ ] Understand qubits and quantum gates.
- [ ] Build basic quantum circuits.
- [ ] Explore quantum superposition and entanglement.
- [ ] Implement Grover's algorithm demonstration.
- [ ] Implement a small-number Shor's algorithm demonstration.
- [ ] Document the implications of quantum algorithms for cryptography.

### Phase III — Post-Quantum Cryptography

- [ ] Study NIST post-quantum cryptography standards.
- [ ] Explore ML-DSA (FIPS 204).
- [ ] Explore SLH-DSA (FIPS 205).
- [ ] Implement classical signature experiments.
- [ ] Implement post-quantum signature experiments.
- [ ] Compare signature sizes and performance.

### Phase IV — Hybrid Key Management

- [ ] Design hybrid classical/PQC signer architecture.
- [ ] Extend signer metadata.
- [ ] Explore key rotation and revocation.
- [ ] Implement key lifecycle management.
- [ ] Explore replay protection.
- [ ] Integrate post-quantum verification experiments.

### Phase V — Python Backend Integration

- [ ] Set up FastAPI.
- [ ] Integrate Python cryptographic operations.
- [ ] Implement PQC signing and verification experiments.
- [ ] Connect the React frontend to the backend.
- [ ] Integrate backend operations with Solana.
- [ ] Test end-to-end workflows.

### Phase VI — Security Research and Deployment

- [ ] Review the complete architecture.
- [ ] Perform security testing.
- [ ] Investigate on-chain PQC verification approaches.
- [ ] Document limitations and security assumptions.
- [ ] Publish technical documentation.

---

## ⚠️ Important Security Disclaimer

QShield is an educational and experimental research project.

The current Solana program does not implement post-quantum transaction authentication.

Solana's native transaction authorization continues to use Ed25519. QShield currently implements signer management and on-chain transaction commitments; it does not replace Solana's native signature verification.

The current implementation should not be described as quantum-resistant authentication.

Post-quantum signature integration and verification are planned research objectives, not completed features.

The project is not intended for production financial applications and has not undergone a complete independent security audit.

---

## 📚 Documentation

- [Phase I Build Log](BUILD_LOG_PHASE_I.md)
- [NIST Post-Quantum Cryptography](https://csrc.nist.gov/projects/post-quantum-cryptography)
- [Solana Explorer — QShield Devnet](https://explorer.solana.com/address/2QusvcEf1ij8kN1DZRMHmkRahSK1QaBjTLFtiJ5mXk3b?cluster=devnet)

More technical documentation will be added as development progresses.

---

## 🤝 Contributions

Contributions, suggestions, and discussions are welcome.

Areas of interest include:

- Solana development.
- Rust and Anchor.
- Quantum computing.
- Post-quantum cryptography.
- Blockchain security research.

---

## 👨‍💻 Author

**Syed Ghufran Hassan**

Blockchain Developer | Web3 Researcher

Exploring blockchain security, cryptography, and emerging technologies.

---

## 📜 License

A project license has not yet been specified. Licensing information will be added when the repository license is selected.