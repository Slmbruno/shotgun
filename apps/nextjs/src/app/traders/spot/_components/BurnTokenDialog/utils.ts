import { toast } from "sonner"

import { USDC_SOL_ADDRESS, WSOL_ADDRESS } from "@shotgun/types/solana"

export function getBurnableAddresses(frozenAccounts: string[], tokenAddresses: string[]): string[] {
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
