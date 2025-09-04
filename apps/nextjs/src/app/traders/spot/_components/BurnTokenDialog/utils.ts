import { toast } from "sonner"

import { USDC_SOL_ADDRESS, WSOL_ADDRESS } from "@shotgun/types/solana"
import handleApiResponse from "@shotgun/utils/api"

import { confirmTransactionsToaster } from "~/app/utils/transactions"
import { executionApiBaseUrl } from "~/constants"

type FrozenAccountResponse = {
  token_account: string
  token_address: string
}

export async function handleBurn(
  authToken: string | null,
  walletAddress: string,
  tokenAddresses: string[],
  setIsConfirming: (isConfirming: boolean) => void,
  setIsOpen: (isOpen: boolean) => void
): Promise<string[] | null> {
  if (!authToken) return null
  setIsConfirming(false)
  setIsOpen(false)
  const signatures = await burnTokens(authToken, walletAddress, tokenAddresses)
  await confirmTransactionsToaster(signatures, {
    loadingToastText: "Burning tokens...",
    successToastText: "Tokens burned successfully!",
    failedToastText: "Failed to burn tokens",
    mixedToastText: "Failed to burn some tokens",
  })
  return signatures
}

async function burnTokens(
  authToken: string,
  walletAddress: string,
  tokenAddresses: string[]
): Promise<string[]> {
  const burnableAddresses = await getBurnableAddresses(authToken, walletAddress, tokenAddresses)
  const url = new URL(
    `${executionApiBaseUrl}/users/me/token_accounts/burn?wallet_address=${walletAddress}`
  )
  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${authToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      token_addresses: burnableAddresses,
      action_settings: {
        gas_price: 50000,
        gas_limit: 0,
        use_jito: false,
        jito_bribe: 0,
        bloxroute_bribe: 0,
        use_bloxroute: false,
        use_tpu_client: false,
      },
    }),
  })
  return await handleApiResponse<string[]>(response)
}

async function getBurnableAddresses(
  authToken: string,
  walletAddress: string,
  tokenAddresses: string[]
): Promise<string[]> {
  const frozenAccounts = await getFrozenAccounts(authToken, walletAddress)
  return tokenAddresses.filter((tokenAddress) => {
    if (frozenAccounts.includes(tokenAddress)) {
      toast.error(`${tokenAddress} is frozen`)
      return
    }
    if (tokenAddress === WSOL_ADDRESS) {
      toast.error("Cannot burn WSOL")
      return
    }
    if (tokenAddress === USDC_SOL_ADDRESS) {
      toast.error("Cannot burn USDC")
      return
    }
    return tokenAddress
  })
}

async function getFrozenAccounts(authToken: string, walletAddress: string): Promise<string[]> {
  const response = await fetch(
    `${executionApiBaseUrl}/users/me/token_accounts/frozen?wallet_address=${walletAddress}`,
    {
      headers: {
        Method: "GET",
        Accept: "application/json",
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      },
    }
  )
  const frozenAccounts = await handleApiResponse<FrozenAccountResponse[]>(response)
  return frozenAccounts.map((account) => account.token_address)
}
