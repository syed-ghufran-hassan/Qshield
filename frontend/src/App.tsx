import { useEffect, useMemo, useState } from "react";
import {
  PublicKey,
  SystemProgram,
} from "@solana/web3.js";

import {
  AnchorProvider,
  Program,
} from "@anchor-lang/core";

import {
  useAnchorWallet,
  useConnection,
  useWallet,
} from "@solana/wallet-adapter-react";

import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

import "./App.css";

import type { Qshield } from "./idl/qshield";
import qshieldIdl from "./idl/qshield.json";

type TransactionRecordView = {
  publicKey: PublicKey;
  account: {
    authority: PublicKey;
    signer: PublicKey;
    transactionId: number[];
    payloadHash: number[];
    recordedAt: any;
  };
};

function App() {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();
  const { publicKey } = useWallet();

  const [registryAddress, setRegistryAddress] = useState("");
  const [registryStatus, setRegistryStatus] = useState("Connect your wallet");
  const [registryData, setRegistryData] = useState<any>(null);

  const [newSigner, setNewSigner] = useState("");

  const [transactionId, setTransactionId] = useState("");
  const [payloadHash, setPayloadHash] = useState("");

  const [transactionRecords, setTransactionRecords] = useState<
    TransactionRecordView[]
  >([]);

  const [actionStatus, setActionStatus] = useState("");
  const [transactionSignature, setTransactionSignature] = useState("");

  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [busyAction, setBusyAction] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  // Initialize Anchor program.
  const program = useMemo(() => {
    if (!wallet) return null;

    const provider = new AnchorProvider(
      connection,
      wallet,
      AnchorProvider.defaultOptions()
    );

    return new Program<Qshield>(
      qshieldIdl as Qshield,
      provider
    );
  }, [connection, wallet]);

  // Derive registry PDA using the authority wallet.
  function getRegistryPda(authority: PublicKey) {
    const programId = new PublicKey(qshieldIdl.address);

    return PublicKey.findProgramAddressSync(
      [
        new TextEncoder().encode("registry"),
        authority.toBuffer(),
      ],
      programId
    )[0];
  }

  // Derive transaction record PDA.
  function getTransactionRecordPda(
    registryPda: PublicKey,
    idBytes: number[]
  ) {
    const programId = new PublicKey(qshieldIdl.address);

    return PublicKey.findProgramAddressSync(
      [
        new TextEncoder().encode("tx"),
        registryPda.toBuffer(),
        Uint8Array.from(idBytes),
      ],
      programId
    )[0];
  }

  // Convert a 32-byte hexadecimal value into an array of 32 numbers.
  function parseBytes32(value: string, fieldName: string): number[] {
    const normalized = value.trim().replace(/^0x/i, "");

    if (!/^[0-9a-fA-F]{64}$/.test(normalized)) {
      throw new Error(
        `${fieldName} must contain exactly 64 hexadecimal characters (32 bytes).`
      );
    }

    const bytes = Array.from(
      { length: 32 },
      (_, index) =>
        parseInt(normalized.slice(index * 2, index * 2 + 2), 16)
    );

    if (bytes.every((byte) => byte === 0)) {
      throw new Error(`${fieldName} cannot be all zeros.`);
    }

    return bytes;
  }

  // Convert byte arrays to readable hexadecimal.
  function bytesToHex(bytes: number[]) {
    return (
      "0x" +
      Array.from(bytes)
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("")
    );
  }

  // Load registry information.
  useEffect(() => {
    async function loadRegistry() {
      if (!program || !publicKey) {
        setRegistryStatus("Connect your wallet to inspect the registry.");
        setRegistryAddress("");
        setRegistryData(null);
        setTransactionRecords([]);
        return;
      }

      try {
        setLoading(true);
        setRegistryStatus("Checking Devnet...");

        const registryPda = getRegistryPda(publicKey);

        setRegistryAddress(registryPda.toBase58());

        const accountInfo = await connection.getAccountInfo(registryPda);

        if (!accountInfo) {
          setRegistryData(null);
          setTransactionRecords([]);
          setRegistryStatus("Registry not found. Register your first signer.");
          return;
        }

        const registry = await program.account.signerRegistry.fetch(
          registryPda
        );

        setRegistryData(registry);
        setRegistryStatus("Registry found on Devnet.");
      } catch (error) {
        console.error("Registry lookup failed:", error);
        setRegistryStatus(
          "Could not read registry. Check the browser console."
        );
      } finally {
        setLoading(false);
      }
    }

    loadRegistry();
  }, [program, publicKey, connection, refreshCount]);

  // Load transaction history from on-chain TransactionRecord accounts.
  useEffect(() => {
    async function loadTransactionHistory() {
      if (!program || !publicKey || !registryData) {
        setTransactionRecords([]);
        return;
      }

      try {
        setHistoryLoading(true);

        const records =
          await program.account.transactionRecord.all([
            {
              memcmp: {
                offset: 8,
                bytes: publicKey.toBase58(),
              },
            },
          ]);

        setTransactionRecords(
          records as TransactionRecordView[]
        );
      } catch (error) {
        console.error("Transaction history lookup failed:", error);
        setActionStatus(
          "Could not load transaction history. Check the browser console."
        );
      } finally {
        setHistoryLoading(false);
      }
    }

    loadTransactionHistory();
  }, [program, publicKey, registryData, refreshCount]);

  // Register a signer.
  async function handleRegisterSigner() {
    if (!program || !publicKey) {
      setActionStatus("Please connect your wallet first.");
      return;
    }

    try {
      setBusyAction("register");
      setActionStatus("Validating signer address...");
      setTransactionSignature("");

      const signerPublicKey = new PublicKey(newSigner.trim());

      if (signerPublicKey.equals(PublicKey.default)) {
        throw new Error("The zero public key cannot be registered.");
      }

      const registryPda = getRegistryPda(publicKey);

      setActionStatus("Waiting for wallet approval...");

      const signature = await program.methods
        .registerSigner(signerPublicKey)
        .accountsPartial({
          registry: registryPda,
          authority: publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      setTransactionSignature(signature);
      setActionStatus("Signer registered successfully!");
      setNewSigner("");

      setRefreshCount((count) => count + 1);
    } catch (error: any) {
      console.error("Register signer failed:", error);
      setActionStatus(
        error?.message ?? "Registration failed."
      );
    } finally {
      setBusyAction("");
    }
  }

  // Rotate the current signer.
  async function handleRotateSigner() {
    if (!program || !publicKey || !registryData) {
      setActionStatus("Connect the registry authority wallet first.");
      return;
    }

    try {
      setBusyAction("rotate");
      setActionStatus("Validating new signer...");
      setTransactionSignature("");

      const signerPublicKey = new PublicKey(newSigner.trim());

      if (signerPublicKey.equals(PublicKey.default)) {
        throw new Error("The zero public key cannot be used.");
      }

      if (signerPublicKey.equals(registryData.currentSigner)) {
        throw new Error(
          "The new signer must differ from the current signer."
        );
      }

      const registryPda = getRegistryPda(publicKey);

      setActionStatus("Waiting for authority wallet approval...");

      const signature = await program.methods
        .rotateSigner(signerPublicKey)
        .accountsPartial({
          registry: registryPda,
          authority: publicKey,
        })
        .rpc();

      setTransactionSignature(signature);
      setActionStatus("Signer rotated successfully!");
      setNewSigner("");

      setRefreshCount((count) => count + 1);
    } catch (error: any) {
      console.error("Signer rotation failed:", error);
      setActionStatus(
        error?.message ?? "Signer rotation failed."
      );
    } finally {
      setBusyAction("");
    }
  }

  // Revoke the current signer.
  async function handleRevokeSigner() {
    if (!program || !publicKey || !registryData) {
      setActionStatus("Connect the registry authority wallet first.");
      return;
    }

    if (!registryData.active) {
      setActionStatus("The signer is already revoked.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to revoke the current signer? " +
      "The registry will become inactive."
    );

    if (!confirmed) return;

    try {
      setBusyAction("revoke");
      setActionStatus("Waiting for authority wallet approval...");
      setTransactionSignature("");

      const registryPda = getRegistryPda(publicKey);

      const signature = await program.methods
        .revokeSigner()
        .accountsPartial({
          registry: registryPda,
          authority: publicKey,
        })
        .rpc();

      setTransactionSignature(signature);
      setActionStatus("Signer revoked successfully!");

      setRefreshCount((count) => count + 1);
    } catch (error: any) {
      console.error("Signer revocation failed:", error);
      setActionStatus(
        error?.message ?? "Signer revocation failed."
      );
    } finally {
      setBusyAction("");
    }
  }

  // Record a transaction on-chain.
  async function handleRecordTransaction() {
    if (!program || !publicKey || !registryData) {
      setActionStatus("Connect your registry wallet first.");
      return;
    }

    try {
      setBusyAction("record");
      setActionStatus("Validating transaction data...");
      setTransactionSignature("");

      if (!registryData.active) {
        throw new Error(
          "The registry is inactive. Rotate the signer to reactivate it."
        );
      }

      if (!registryData.currentSigner.equals(publicKey)) {
        throw new Error(
          "The connected wallet must be the current signer to record a transaction. " +
          "This frontend currently supports recording when the authority wallet " +
          "and current signer are the same wallet."
        );
      }

      const idBytes = parseBytes32(
        transactionId,
        "Transaction ID"
      );

      const hashBytes = parseBytes32(
        payloadHash,
        "Payload hash"
      );

      const registryPda = getRegistryPda(publicKey);

      const transactionRecordPda = getTransactionRecordPda(
        registryPda,
        idBytes
      );

      setActionStatus("Waiting for signer wallet approval...");

      const signature = await program.methods
        .recordTransaction(idBytes, hashBytes)
        .accountsPartial({
          registry: registryPda,
          transactionRecord: transactionRecordPda,
          signer: publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      setTransactionSignature(signature);
      setActionStatus("Transaction recorded successfully!");

      setTransactionId("");
      setPayloadHash("");

      setRefreshCount((count) => count + 1);
    } catch (error: any) {
      console.error("Transaction recording failed:", error);
      setActionStatus(
        error?.message ?? "Transaction recording failed."
      );
    } finally {
      setBusyAction("");
    }
  }

  const isAuthority =
    !!publicKey &&
    !!registryData &&
    registryData.authority.equals(publicKey);

  const isCurrentSigner =
    !!publicKey &&
    !!registryData &&
    registryData.currentSigner.equals(publicKey);

  const explorerTransactionUrl = transactionSignature
    ? `https://explorer.solana.com/tx/${transactionSignature}?cluster=devnet`
    : "";

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <h1>⚛️ QShield</h1>
          <p>Quantum-Resistant Blockchain Security Research</p>
          <span className="network">● Solana Devnet</span>
        </div>

        <WalletMultiButton />
      </header>

      <main className="dashboard">

        {/* Wallet */}
        <section className="card">
          <h2>Wallet Connection</h2>

          <p>
            <strong>Status:</strong>{" "}
            {publicKey ? "Connected" : "Not connected"}
          </p>

          <p className="address">
            {publicKey?.toBase58() ?? "No wallet connected"}
          </p>

          <p>
            <strong>Network:</strong> Solana Devnet
          </p>
        </section>

        {/* Registry */}
        <section className="card">
          <h2>Signer Registry</h2>

          <p>
            <strong>Status:</strong>{" "}
            {loading ? "Loading..." : registryStatus}
          </p>

          {registryAddress && (
            <p className="address">
              <strong>Registry PDA:</strong>
              <br />
              {registryAddress}
            </p>
          )}

          {registryData && (
            <div>
              <p>
                <strong>Authority:</strong>
                <br />
                {registryData.authority.toBase58()}
              </p>

              <p>
                <strong>Current Signer:</strong>
                <br />
                {registryData.currentSigner.toBase58()}
              </p>

              <p>
                <strong>Active:</strong>{" "}
                <span className={registryData.active ? "status" : "error"}>
                  {registryData.active ? "Yes" : "No"}
                </span>
              </p>

              <p>
                <strong>Rotation Count:</strong>{" "}
                {registryData.rotationCount.toString()}
              </p>

              <p>
                <strong>Connected wallet role:</strong>{" "}
                {isAuthority && isCurrentSigner
                  ? "Authority + Current Signer"
                  : isAuthority
                    ? "Authority"
                    : isCurrentSigner
                      ? "Current Signer"
                      : "Not recognized"}
              </p>
            </div>
          )}
        </section>

        {/* Register Signer */}
        <section className="card">
          <h2>Register Signer</h2>

          <p>
            Register the public key that QShield will recognize as
            its initial current signer.
          </p>

          <label htmlFor="newSigner">
            Signer Public Key
          </label>

          <input
            id="newSigner"
            type="text"
            placeholder="Enter Solana public key"
            value={newSigner}
            onChange={(event) => setNewSigner(event.target.value)}
            disabled={!!busyAction || !!registryData}
          />

          <button
            onClick={handleRegisterSigner}
            disabled={
              !publicKey ||
              !program ||
              !!busyAction ||
              !!registryData ||
              !newSigner.trim()
            }
          >
            {busyAction === "register"
              ? "Registering..."
              : "Register Signer"}
          </button>

          {registryData && (
            <p className="muted">
              A registry already exists for this wallet.
              Use the rotation interface below to change the signer.
            </p>
          )}
        </section>

        {/* Signer Rotation */}
        <section className="card">
          <h2>Rotate Signer</h2>

          <p>
            Replace the current signer with a new public key.
            Only the registry authority can perform this operation.
          </p>

          <label htmlFor="rotationSigner">
            New Signer Public Key
          </label>

          <input
            id="rotationSigner"
            type="text"
            placeholder="Enter new Solana public key"
            value={newSigner}
            onChange={(event) => setNewSigner(event.target.value)}
            disabled={!registryData || !isAuthority || !!busyAction}
          />

          <button
            onClick={handleRotateSigner}
            disabled={
              !program ||
              !registryData ||
              !isAuthority ||
              !!busyAction ||
              !newSigner.trim()
            }
          >
            {busyAction === "rotate"
              ? "Rotating..."
              : "Rotate Signer"}
          </button>

          {!isAuthority && registryData && (
            <p className="muted">
              Connect the registry authority wallet to rotate the signer.
            </p>
          )}
        </section>

        {/* Signer Revocation */}
        <section className="card">
          <h2>Revoke Signer</h2>

          <p>
            Revoke the current signer and deactivate the registry.
            This operation requires authority approval.
          </p>

          <p>
            <strong>Registry status:</strong>{" "}
            {registryData
              ? registryData.active
                ? "Active"
                : "Revoked"
              : "No registry"}
          </p>

          <button
            className="danger-button"
            onClick={handleRevokeSigner}
            disabled={
              !program ||
              !registryData ||
              !isAuthority ||
              !registryData.active ||
              !!busyAction
            }
          >
            {busyAction === "revoke"
              ? "Revoking..."
              : "Revoke Current Signer"}
          </button>
        </section>

        {/* Record Transaction */}
        <section className="card">
          <h2>Record Transaction</h2>

          <p>
            Store a transaction ID and its payload hash on Solana Devnet.
            Both values must be exactly 32 bytes.
          </p>

          <label htmlFor="transactionId">
            Transaction ID (32-byte hex)
          </label>

          <input
            id="transactionId"
            type="text"
            placeholder="64 hexadecimal characters"
            value={transactionId}
            onChange={(event) => setTransactionId(event.target.value)}
            disabled={!!busyAction}
          />

          <label htmlFor="payloadHash">
            Payload Hash (32-byte hex)
          </label>

          <input
            id="payloadHash"
            type="text"
            placeholder="64 hexadecimal characters"
            value={payloadHash}
            onChange={(event) => setPayloadHash(event.target.value)}
            disabled={!!busyAction}
          />

          <button
            onClick={handleRecordTransaction}
            disabled={
              !program ||
              !registryData ||
              !registryData.active ||
              !isCurrentSigner ||
              !!busyAction ||
              !transactionId.trim() ||
              !payloadHash.trim()
            }
          >
            {busyAction === "record"
              ? "Recording..."
              : "Record Transaction"}
          </button>

          {!registryData?.active && registryData && (
            <p className="muted">
              The registry must be active before recording transactions.
            </p>
          )}

          {registryData?.active && !isCurrentSigner && (
            <p className="muted">
              Connect the current signer wallet to authorize transaction recording.
              This frontend currently supports the case where the current signer
              is also the registry authority wallet.
            </p>
          )}
        </section>

        {/* Transaction History */}
        <section className="card history-card">
          <h2>Transaction History</h2>

          <p>
            On-chain transaction records associated with this registry.
          </p>

          {historyLoading && (
            <p>Loading transaction history from Devnet...</p>
          )}

          {!historyLoading && transactionRecords.length === 0 && (
            <p className="muted">
              No transaction records found for this registry.
            </p>
          )}

          {transactionRecords.length > 0 && (
            <div className="history-list">
              {transactionRecords.map((record) => {
                const timestamp = Number(
                  record.account.recordedAt.toString()
                );

                const date = new Date(timestamp * 1000);

                return (
                  <article
                    className="transaction-item"
                    key={record.publicKey.toBase58()}
                  >
                    <h3>Transaction Record</h3>

                    <p>
                      <strong>Record PDA:</strong>
                      <br />
                      {record.publicKey.toBase58()}
                    </p>

                    <p>
                      <strong>Signer:</strong>
                      <br />
                      {record.account.signer.toBase58()}
                    </p>

                    <p>
                      <strong>Transaction ID:</strong>
                      <br />
                      <code>
                        {bytesToHex(record.account.transactionId)}
                      </code>
                    </p>

                    <p>
                      <strong>Payload Hash:</strong>
                      <br />
                      <code>
                        {bytesToHex(record.account.payloadHash)}
                      </code>
                    </p>

                    <p>
                      <strong>Recorded At:</strong>
                      <br />
                      {Number.isNaN(date.getTime())
                        ? "Unknown timestamp"
                        : date.toLocaleString()}
                    </p>

                    <a
                      href={`https://explorer.solana.com/address/${record.publicKey.toBase58()}?cluster=devnet`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Record Account
                    </a>
                  </article>
                );
              })}
            </div>
          )}

          <button
            className="secondary-button"
            onClick={() => setRefreshCount((count) => count + 1)}
            disabled={!program || !registryData || historyLoading}
          >
            Refresh Registry & History
          </button>
        </section>

        {/* Operation Status */}
        <section className="card">
          <h2>Operation Status</h2>

          <p>
            <strong>Status:</strong>{" "}
            {actionStatus || "No recent operation."}
          </p>

          {transactionSignature && (
            <div className="address">
              <strong>Transaction Signature:</strong>
              <br />
              {transactionSignature}
              <br />
              <a
                href={explorerTransactionUrl}
                target="_blank"
                rel="noreferrer"
              >
                View Transaction on Solana Explorer
              </a>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;