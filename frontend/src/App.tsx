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

function App() {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();
  const { publicKey } = useWallet();

  const [registryAddress, setRegistryAddress] = useState("");
  const [registryStatus, setRegistryStatus] = useState("Connect your wallet");
  const [registryData, setRegistryData] = useState<any>(null);

  const [newSigner, setNewSigner] = useState("");
  const [actionStatus, setActionStatus] = useState("");
  const [transactionSignature, setTransactionSignature] = useState("");

  const [loading, setLoading] = useState(false);
  const [registering, setRegistering] = useState(false);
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

  // Derive registry PDA.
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

  // Load registry information.
  useEffect(() => {
    async function loadRegistry() {
      if (!program || !publicKey) {
        setRegistryStatus("Connect your wallet to inspect the registry.");
        setRegistryAddress("");
        setRegistryData(null);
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

  // Register a new signer.
  async function handleRegisterSigner() {
    if (!program || !publicKey) {
      setActionStatus("Please connect your wallet first.");
      return;
    }

    try {
      setRegistering(true);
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

      // Refresh the registry dashboard.
      setRefreshCount((count) => count + 1);
    } catch (error: any) {
      console.error("Register signer failed:", error);

      setActionStatus(
        error?.message ?? "Registration failed. Check the browser console."
      );
    } finally {
      setRegistering(false);
    }
  }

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
                <strong>Authority:</strong>{" "}
                {registryData.authority.toBase58()}
              </p>

              <p>
                <strong>Current Signer:</strong>{" "}
                {registryData.currentSigner.toBase58()}
              </p>

              <p>
                <strong>Active:</strong>{" "}
                {registryData.active ? "Yes" : "No"}
              </p>

              <p>
                <strong>Rotation Count:</strong>{" "}
                {registryData.rotationCount.toString()}
              </p>
            </div>
          )}
        </section>

        {/* Register Signer */}
        <section className="card">
          <h2>Register Signer</h2>

          <p>
            Register the public key that QShield will recognize as its
            current signer.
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
            disabled={registering || !!registryData}
          />

          <button
            onClick={handleRegisterSigner}
            disabled={
              !publicKey ||
              !program ||
              registering ||
              !!registryData ||
              !newSigner.trim()
            }
          >
            {registering ? "Registering..." : "Register Signer"}
          </button>

          {registryData && (
            <p>
              A registry already exists for this wallet. Use signer
              rotation to change the current signer.
            </p>
          )}

          {actionStatus && (
            <p>
              <strong>Transaction Status:</strong> {actionStatus}
            </p>
          )}

          {transactionSignature && (
            <p className="address">
              <strong>Transaction:</strong>
              <br />

              <a
                href={`https://explorer.solana.com/tx/${transactionSignature}?cluster=devnet`}
                target="_blank"
                rel="noreferrer"
              >
                View on Solana Explorer
              </a>
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;