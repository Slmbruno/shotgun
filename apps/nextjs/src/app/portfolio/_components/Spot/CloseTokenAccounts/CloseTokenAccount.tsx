import { useClosableTokenAccounts } from "./_hooks"

import { useAccountStore } from "@shotgun/zustand"

import CloseAccountsButton from "./CloseAccountsButton"
import { badgeStyle, boxStyle, level, palette } from "./styles"
import InfoTooltipCloseAccount from "./ToolTipCloseAccount"

const CloseTokenAccounts = (params: { selectedWallet: string }) => {
  const authToken = useAccountStore((s) => s.authToken)
  const { data, refetch } = useClosableTokenAccounts(authToken, params.selectedWallet)

  const list = data ?? []
  if (list.length === 0) return null

  const nmrClosableAccounts = list.length

  return (
    <div role="alert" style={boxStyle(nmrClosableAccounts)}>
      <span style={badgeStyle(nmrClosableAccounts)}>{nmrClosableAccounts}</span>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <strong>Closable token account detected</strong>
        <InfoTooltipCloseAccount
          accent={palette[level(nmrClosableAccounts)].bd}
          text="Closable token accounts are accounts with 0 balance that can be closed to get SOL back."
        />
      </div>

      <div style={{ marginLeft: "auto" }}>
        <CloseAccountsButton
          authToken={authToken}
          walletAddress={params.selectedWallet}
          nmrClosableAccounts={nmrClosableAccounts}
          refetch={refetch}
        />
      </div>
    </div>
  )
}

export default CloseTokenAccounts
