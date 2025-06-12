import { ExportWalletMnemonicQueryArgs } from "./useExportWalletMnemonicQuery"
import { GetUserWalletsQueryArgs } from "./useGetUserWalletsQuery"
import { ImportPrivateKeyMutationsArgs } from "./useImportPrivateKeyMutation"

export const queryKeys = {
  getUserWallets: (args: GetUserWalletsQueryArgs) => ["getUserWallets", args],
  exportWalletMnemonic: (args: ExportWalletMnemonicQueryArgs) => ["exportWalletMnemonic", args],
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
