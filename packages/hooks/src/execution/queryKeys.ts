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
}
