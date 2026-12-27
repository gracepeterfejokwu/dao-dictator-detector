
import {
  rpc,
  Contract,
  TransactionBuilder,
  xdr,
  scValToNative,
} from "@stellar/stellar-sdk";

export const TANSU_CONFIG = {
  network: "Stellar Mainnet",
  rpcUrl: "https://mainnet.sorobanrpc.com",
  passphrase: "Public Global Stellar Network ; September 2015",
  contractId:
    "CDXINK2T3P46M4LWK35FVIXXHJ2XHAS4FOVCGVPJ63YV5OVTM24IY5BI",
  projectKey:
    "f596c720f4a32574e92080fa67afc649f22b9e098ecce54b72941a93e217289f",
  projectName: "SCF Public Goods Award - Q4 2026",
  projectSlug: "stellarpgq4",
};

const SOURCE_ACCOUNT =
  "GBMOFLBLOINEUB6BTAF6U3PY6YYYMPZ5LT7R7VQCR6RXALBJZOJ4IYTW";

const server = new rpc.Server(TANSU_CONFIG.rpcUrl);
const contract = new Contract(TANSU_CONFIG.contractId);

function hexToBytes(hex) {
  if (
    typeof hex !== "string" ||
    !/^[0-9a-f]+$/i.test(hex) ||
    hex.length % 2 !== 0
  ) {
    throw new Error("Invalid Tansu project key.");
  }

  return Uint8Array.from(
    hex.match(/.{2}/g),
    (byte) => parseInt(byte, 16)
  );
}

async function callReadOnly(method, args) {
  try {
    const account = await server.getAccount(SOURCE_ACCOUNT);

    const transaction = new TransactionBuilder(account, {
      fee: "100",
      networkPassphrase: TANSU_CONFIG.passphrase,
    })
      .addOperation(contract.call(method, ...args))
      .setTimeout(30)
      .build();

    const simulation = await server.simulateTransaction(transaction);

    if (simulation.error) {
      throw new Error(simulation.error);
    }

    if (!simulation.result?.retval) {
      throw new Error(`No return value received from ${method}.`);
    }

    return scValToNative(simulation.result.retval);
  } catch (error) {
    throw new Error(
      `Tansu ${method} request failed: ${error.message}`
    );
  }
}

export async function fetchTansuProposalPage(page = 0) {
  if (!Number.isInteger(page) || page < 0) {
    throw new Error("Page number must be a non-negative integer.");
  }

  const projectKey = xdr.ScVal.scvBytes(
    hexToBytes(TANSU_CONFIG.projectKey)
  );

  const pageValue = xdr.ScVal.scvU32(page);

  return callReadOnly("get_dao", [
    projectKey,
    pageValue,
  ]);
}

export async function fetchTansuProposals() {
  const allProposals = [];

  for (let page = 0; page < 10; page += 1) {
    const result = await fetchTansuProposalPage(page);

    if (!result || typeof result !== "object") {
      throw new Error("Unexpected Tansu DAO response format.");
    }

    const proposals =
      result.proposals ??
      result.proposal ??
      (Array.isArray(result) ? result : null);

    if (!Array.isArray(proposals)) {
      throw new Error(
        "Could not find the proposals array in the Tansu DAO response."
      );
    }

    if (proposals.length === 0) {
      break;
    }

    allProposals.push(...proposals);

    if (proposals.length < 9) {
      break;
    }
  }

  return allProposals;
}
