
import { useState } from "react";
import {
  checkStellarConnection,
  inspectContract,
} from "./services/stellar";

function StellarPanel() {
  const [connection, setConnection] = useState(null);
  const [contractId, setContractId] = useState("");
  const [contract, setContract] = useState(null);
  const [loadingConnection, setLoadingConnection] = useState(false);
  const [loadingContract, setLoadingContract] = useState(false);
  const [error, setError] = useState("");

  async function handleConnection() {
    setLoadingConnection(true);
    setError("");
    setConnection(null);

    try {
      const result = await checkStellarConnection();
      setConnection(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingConnection(false);
    }
  }

  async function handleContractLookup(event) {
    event.preventDefault();
    setLoadingContract(true);
    setError("");
    setContract(null);

    try {
      const result = await inspectContract(contractId);
      setContract(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingContract(false);
    }
  }

  return (
    <section className="panel wallets-panel">
      <div className="panel-heading">
        <div>
          <div className="eyebrow">BLOCKCHAIN CONNECTION</div>
          <h2>Stellar Testnet</h2>
        </div>
        <span className="panel-tag">TESTNET</span>
      </div>

      <p className="section-description">
        Connect to Stellar Testnet and inspect a Soroban smart contract.
      </p>

      <button
        className="text-button"
        onClick={handleConnection}
        disabled={loadingConnection}
      >
        {loadingConnection ? "Connecting..." : "Check network connection"}
      </button>

      {connection && (
        <div className="risk-insight">
          <strong>CONNECTED</strong>
          <span>
            {connection.network} · Latest ledger:{" "}
            {connection.latestLedger}
          </span>
        </div>
      )}

      <form onSubmit={handleContractLookup} style={{ marginTop: 24 }}>
        <label
          htmlFor="dao-contract"
          style={{ display: "block", marginBottom: 10 }}
        >
          Soroban contract address
        </label>

        <input
          id="dao-contract"
          type="text"
          value={contractId}
          onChange={(event) => setContractId(event.target.value)}
          placeholder="Enter a C... contract address"
          required
          style={{
            width: "100%",
            padding: 14,
            borderRadius: 8,
            border: "1px solid #30394d",
            background: "#111827",
            color: "#ffffff",
            marginBottom: 12,
          }}
        />

        <button
          className="text-button"
          type="submit"
          disabled={loadingContract}
        >
          {loadingContract ? "Inspecting..." : "Inspect contract"}
        </button>
      </form>

      {contract && (
        <div className="risk-insight" style={{ marginTop: 20 }}>
          <strong>CONTRACT FOUND</strong>
          <span>Address: {contract.contractId}</span>
          <span>Network: {contract.network}</span>
          <span>Executable type: {contract.executableType}</span>
        </div>
      )}

      {error && (
        <div role="alert" style={{ color: "#fb7185", marginTop: 16 }}>
          {error}
        </div>
      )}
    </section>
  );
}

export default StellarPanel;
