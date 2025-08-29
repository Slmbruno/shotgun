import React, { useMemo } from "react"
import { QueryObserverResult } from "@tanstack/react-query"

import { TOKEN_ACCOUNT_SOLANA_SIZE } from "@shotgun/types/solana"
import { formatAmount } from "@shotgun/utils/format"

import { closeButtonStyle } from "./styles"
import { handleCloseTokenAccountsButtonClick } from "./utils"

type Props = {
  authToken: string | null
  walletAddress: string
  nmrClosableAccounts: number
  refetch: () => Promise<QueryObserverResult<string[], Error>>
}

const CloseAccountsButton: React.FC<Props> = (props: Props) => {
  const [disabled, setDisabled] = React.useState(false)
  const { authToken, walletAddress, nmrClosableAccounts, refetch } = props

  const onClick = async () => {
    setDisabled(true)
    try {
      await handleCloseTokenAccountsButtonClick(authToken, walletAddress, nmrClosableAccounts)
      await new Promise((r) => setTimeout(r, 5000))
      await refetch()
    } finally {
      setDisabled(false)
    }
  }

  const text = useMemo(
    () =>
      disabled
        ? "Claiming..."
        : `Claim ${formatAmount(nmrClosableAccounts * TOKEN_ACCOUNT_SOLANA_SIZE, { precision: 2 })} SOL`,
    [disabled, nmrClosableAccounts]
  )

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      style={closeButtonStyle}
      onMouseDown={(e) => (e.currentTarget.style.transform = "translateY(1px)")}
      onMouseUp={(e) => (e.currentTarget.style.transform = "translateY(0)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
    >
      {text}
    </button>
  )
}

export default CloseAccountsButton
