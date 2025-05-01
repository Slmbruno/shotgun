import { ExportWalletMnemonicQueryArgs } from "./useExportWalletMnemonicQuery"
import { GetUserWalletsQueryArgs } from "./useGetUserWalletsQuery"

export const queryKeys = {
  getUserWallets: (args: GetUserWalletsQueryArgs) => ["getUserWallets", args],
  exportWalletMnemonic: (args: ExportWalletMnemonicQueryArgs) => ["exportWalletMnemonic", args],
}
