# ⚛️ QShield

### Exploring Quantum-Resistant Security for Blockchain Applications

QShield is an open-source blockchain security research project exploring how existing blockchain applications can prepare for the post-quantum cryptography era.

The project combines **Solana, Rust, Anchor, Python, and Qiskit** to explore signer management, transaction integrity, quantum computing, and post-quantum cryptographic techniques.

The long-term objective is to investigate how classical and post-quantum cryptography can work together in blockchain applications.

> **Current status:** Phase I — Solana/Rust/Anchor foundation completed.
> **Next milestone:** Phase 1.5 — React frontend development.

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

| Technology   | Purpose                                    |
| ------------ | ------------------------------------------ |
| Solana       | Blockchain infrastructure                  |
| Rust         | On-chain program development               |
| Anchor       | Solana program framework                   |
| TypeScript   | Integration testing and client interaction |
| React + Vite | Planned frontend                           |
| Python       | Planned cryptographic backend              |
| Qiskit       | Planned quantum computing experiments      |
| ML-DSA       | Planned post-quantum signature research    |
| SLH-DSA      | Planned hash-based signature research      |

---

## 📌 Current Implementation — Phase I

Phase I establishes the Solana smart contract foundation.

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

The program currently validates:

- Authorized signer access.
- Active registry status.
- Non-zero signer public keys.
- Non-zero transaction identifiers.
- Non-zero payload hashes.
- Duplicate transaction record prevention.

---

## 🧪 Testing

Phase I includes eight TypeScript integration tests.

| # | Test                                      | Status   |
| - | ----------------------------------------- | -------- |
| 1 | Register signer                           | ✅ Passed |
| 2 | Rotate signer                             | ✅ Passed |
| 3 | Revoke signer                             | ✅ Passed |
| 4 | Record transaction                        | ✅ Passed |
| 5 | Reject unauthorized signer                | ✅ Passed |
| 6 | Reject duplicate transaction              | ✅ Passed |
| 7 | Reject revoked signer                     | ✅ Passed |
| 8 | Test registry reactivation after rotation | ✅ Passed |

**Result: 8 integration tests passed.**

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

The development environment used for Phase I:

| Tool       | Version |
| ---------- | ------- |
| Rust       | 1.89.0  |
| Solana CLI | 2.3.0   |
| Anchor CLI | 1.1.2   |
| Node.js    | 22.18.0 |
| npm        | 11.6.2  |

### 1. Clone the repository

```bash
git clone https://github.com/syed-ghufran-hassan/Qshield.git

cd Qshield
```

### 2. Install dependencies

```bash
npm install
```

### 3. Build the Solana program

```bash
anchor build
```

### 4. Run TypeScript checks

```bash
npx tsc --noEmit
```

### 5. Run integration tests

```bash
anchor test
```

The Anchor test configuration uses Surfpool for the local development environment.

---

## 🔑 Program Information

| Property                    | Value                                          |
| --------------------------- | ---------------------------------------------- |
| Program Name                | QShield                                        |
| Program ID                  | `2QusvcEf1ij8kN1DZRMHmkRahSK1QaBjTLFtiJ5mXk3b` |
| Blockchain                  | Solana                                         |
| Framework                   | Anchor                                         |
| Language                    | Rust                                           |
| Current Testing Environment | Local                                          |

---

## 🗺️ Development Roadmap

### Phase I — Solana + Rust + Anchor ✅

- [x] Create integration tests.
- [x] Create the Solana program.
- [x] Implement signer registration.
- [x] Implement signer rotation.
- [x] Implement signer revocation.
- [x] Implement transaction recording.
- [x] Implement PDA-based account storage.
- [x] Pass all eight integration tests.
- [x] Document Phase I implementation.

### Phase 1.5 — React Frontend 🚧

- [ ] Integrate Phantom wallet.
- [ ] Set up React + Vite + TypeScript.
- [ ] Connect frontend to QShield program.
- [ ] Build signer registration interface.
- [ ] Build signer rotation interface.
- [ ] Build signer revocation interface.
- [ ] Build transaction recording interface.
- [ ] Display on-chain registry and transaction information.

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
- [ ] Explore Solana Devnet deployment.
- [ ] Document limitations and security assumptions.
- [ ] Publish technical documentation.

---

## ⚠️ Important Security Disclaimer

QShield is currently an educational and experimental research project.

The current Solana program does not implement post-quantum transaction authentication.

Solana's native transaction authorization continues to use Ed25519. QShield currently implements signer management and on-chain transaction commitments; it does not replace Solana's native signature verification.

Post-quantum signature integration and verification are planned research objectives, not completed features.

The project is not intended for production financial applications.

---

## 📚 Documentation

- [Phase I Build Log](BUILD_LOG_PHASE_I.md)
- [NIST Post-Quantum Cryptography](https://csrc.nist.gov/projects/post-quantum-cryptography)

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
