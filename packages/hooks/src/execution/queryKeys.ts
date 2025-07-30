import { ExportPrivateKeyMutationsArgs } from "./useExportPrivateKeyQuery"

export const queryKeys = {
  getUserWallets: ["getUserWallets"],
  exportWalletMnemonic: (args: ExportPrivateKeyMutationsArgs) => ["exportPrivateKey", args],
  getTokensSearch: (query: string) => ["getTokensSearch", query],
  getTokenSearchByTokenAddress: (tokenAddress: string) => [
    "getTokenSearchByTokenAddress",
    tokenAddress,
  ],
  getBalances: (walletAddress: string) => ["getBalances", walletAddress],
  getTokenPrices: (addresses: string[]) => ["getTokenPrices", addresses],
  getTokenPrice: (address: string) => ["getTokenPrice", address],
}
