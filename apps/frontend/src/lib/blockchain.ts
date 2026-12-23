import { createPublicClient, http, type Abi, type Hex } from 'viem';
import { foundry } from 'viem/chains';
import abi from './HashStorage.json';

const rpcUrl = (import.meta.env.VITE_RPC_URL as string | undefined) ?? 'http://127.0.0.1:8545';

export const publicClient = createPublicClient({
  chain: foundry,
  transport: http(rpcUrl),
});

// The generated artifact has no exported type; viem needs the contract ABI shape.
export const storageContractAbi = abi['contracts']['src/HashStorage.sol:HashStorage'][
  'abi'
] as unknown as Abi;

export const STORAGE_CONTRACT_ADDRESS = ((import.meta.env.VITE_HASH_STORAGE_ADDRESS as
  string | undefined) ?? '0x8464135c8F25Da09e49BC8782676a84730C318bC') as Hex;
