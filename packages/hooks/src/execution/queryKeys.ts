import { ExportPrivateKeyMutationsArgs } from "./useExportPrivateKeyQuery"
import { ImportPrivateKeyMutationsArgs } from "./useImportPrivateKeyMutation"

export const queryKeys = {
  getUserWallets: ["getUserWallets"],
  exportWalletMnemonic: (args: ExportPrivateKeyMutationsArgs) => ["exportPrivateKey", args],
  importPrivateKeyMutations: (args: ImportPrivateKeyMutationsArgs) => [
    "importPrivateKeyMutations",
    args,
  ],
  getSolPrice: ["getSolPrice"],
  getTokensSearch: (query: string) => ["getTokensSearch", query],
  getTokenSearchByTokenAddress: (tokenAddress: string) => [
    "getTokenSearchByTokenAddress",
    tokenAddress,
  ],
  getBalances: (walletAddress: string) => ["getBalances", walletAddress],
  getTokenPrices: (addresses: string[]) => ["getTokenPrices", addresses],
  getTokenPrice: (address: string) => ["getTokenPrice", address],
}
