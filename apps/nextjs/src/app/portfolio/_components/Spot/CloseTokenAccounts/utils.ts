import handleApiResponse from "@shotgun/utils/api"

import { confirmTransactionsToaster } from "~/app/utils/transactions"
import { executionApiBaseUrl } from "~/constants"

export async function getClosableTokenAccounts(
  authToken: string | null,
  walletAddress: string
): Promise<string[]> {
  if (!authToken) return []
  const response = await fetch(
    `${executionApiBaseUrl}/users/me/token_accounts/closable?wallet_address=${walletAddress}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      },
    }
  )
  return await handleApiResponse<string[]>(response)
}

async function closeTokenAccounts(authToken: string, walletAddress: string): Promise<string[]> {
  const response = await fetch(
    `${executionApiBaseUrl}/users/me/token_accounts/close?wallet_address=${walletAddress}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        gas_price: 50000,
        use_jito: false,
        jito_bribe: 0,
        bloxroute_bribe: 0,
        use_bloxroute: false,
        use_tpu_client: false,
      }),
    }
  )
  return handleApiResponse<string[]>(response)
}

export async function handleCloseTokenAccountsButtonClick(
  authToken: string | null,
  walletAddress: string,
  nmrClosableAccounts: number
) {
  if (!authToken) return
  const txns = await closeTokenAccounts(authToken, walletAddress)
  await confirmTransactionsToaster(txns, {
    loadingToastText: "Closing token accounts...",
    failedToastText: "Failed to close token accounts",
    mixedToastText: "Failed to close some token accounts",
    successToastText: `Closed ${nmrClosableAccounts} token accounts`,
  })
}
