import { QueryObserverResult } from "@tanstack/react-query"
import { toast } from "sonner"

import handleApiResponse from "@shotgun/utils/api"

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
  if ("error" in txns) {
    toast.error("Failed to close token accounts")
    return
  }
  toast.success(`Closed ${nmrClosableAccounts} token accounts`)
}
