
import { rpc, StrKey } from "@stellar/stellar-sdk";

// DAO WATCH starts on Stellar Testnet.
export const STELLAR_NETWORK = {
  name: "Stellar Testnet",
  rpcUrl: "https://soroban-testnet.stellar.org",
  passphrase: "Test SDF Network ; September 2015",
};

const server = new rpc.Server(STELLAR_NETWORK.rpcUrl);

/**
 * Checks whether the Stellar Testnet RPC is reachable.
 */
export async function checkStellarConnection() {
  try {
    const health = await server.getHealth();

    return {
      connected: true,
      network: STELLAR_NETWORK.name,
      latestLedger: health.latestLedger,
      status: health.status,
    };
  } catch (error) {
    throw new Error(
      `Could not connect to Stellar Testnet: ${error.message}`
    );
  }
}

/**
 * Validates a contract ID and checks whether it exists on Testnet.
 */
export async function inspectContract(contractId) {
  const normalizedId = contractId.trim();

  if (!StrKey.isValidContract(normalizedId)) {
    throw new Error(
      "Invalid Stellar contract address. Enter a valid C... contract ID."
    );
  }

  try {
    const instance = await server.getContractInstance(normalizedId);

    return {
      contractId: normalizedId,
      exists: true,
      executableType: instance.executable.type,
      network: STELLAR_NETWORK.name,
    };
  } catch (error) {
    throw new Error(
      `Contract lookup failed. Check that the contract exists on Stellar Testnet. Details: ${error.message}`
    );
  }
}

/**
 * Returns the latest ledger information.
 */
export async function getLatestLedger() {
  return server.getLatestLedger();
}
