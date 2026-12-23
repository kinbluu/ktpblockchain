import { createPublicClient, http, type Abi, type Hex } from 'viem';
import { foundry } from 'viem/chains';
import abi from './HashStorage.json';

const rpcUrl = (import.meta.env.VITE_RPC_URL as string | undefined) ?? 'http://127.0.0.1:8545';

export const publicClient = createPublicClient({
  chain: foundry,
  transport: http(rpcUrl),
});

// Generated from contracts/sync-abi.sh; the JSON file is a plain ABI array.
export const storageContractAbi = abi as Abi;

const contractAddress = import.meta.env.VITE_HASH_STORAGE_ADDRESS as string | undefined;
if (!contractAddress) {
  throw new Error(
    'VITE_HASH_STORAGE_ADDRESS belum di-set. Isi dari contracts/deployed-addresses.json (field HashStorage).',
  );
}

export const STORAGE_CONTRACT_ADDRESS = contractAddress as Hex;
