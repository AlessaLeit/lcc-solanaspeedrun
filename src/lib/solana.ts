export const SOLANA_NETWORK =
  (process.env.NEXT_PUBLIC_SOLANA_NETWORK as
    "devnet" | "testnet" | "mainnet-beta" | undefined) ?? "devnet";

// Wallet that "receives" the bids for the demo auction.
// Defaults to a throwaway devnet address generated for this project.
export const AUCTION_WALLET =
  process.env.NEXT_PUBLIC_AUCTION_WALLET ??
  "GcxzzjqyGrBjnotrihShrsKutTFeynVDmD7g5teJZPN3";

export function explorerTxUrl(signature: string) {
  const cluster =
    SOLANA_NETWORK === "mainnet-beta" ? "" : `?cluster=${SOLANA_NETWORK}`;
  return `https://explorer.solana.com/tx/${signature}${cluster}`;
}

export function explorerAddressUrl(address: string) {
  const cluster =
    SOLANA_NETWORK === "mainnet-beta" ? "" : `?cluster=${SOLANA_NETWORK}`;
  return `https://explorer.solana.com/address/${address}${cluster}`;
}

export function shortenAddress(address: string, chars = 4) {
  return `${address.slice(0, chars)}…${address.slice(-chars)}`;
}
