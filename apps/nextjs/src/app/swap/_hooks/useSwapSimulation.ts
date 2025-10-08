import { useCallback, useState } from "react"
import { toast } from "sonner"

import { useSimulateSwapMutation } from "@shotgun/hooks/swap"

import { SOL_ADDRESS, WSOL_ADDRESS } from "@shotgun/types/solana"

import { executionApiBaseUrl } from "~/constants"

type SimulationToken = {
  address: string
  decimals: number
  denom?: string | null
}

type SwapSimulationParams = {
  amount: string
  fromToken: SimulationToken
  toToken: SimulationToken
  walletAddress: string
  slippage: number
  onError?: (error: string) => void
}

type UseSwapSimulationReturn = {
  runSimulation: (params: SwapSimulationParams) => Promise<number | null>
  isSimulating: boolean
}

export const useSwapSimulation = (): UseSwapSimulationReturn => {
  const [isSimulating, setIsSimulating] = useState(false)

  const { mutateAsync: simulateSwapMutation } = useSimulateSwapMutation(executionApiBaseUrl)

  const runSimulation = useCallback(
    async (params: SwapSimulationParams): Promise<number | null> => {
      const { amount, fromToken, toToken, walletAddress, slippage, onError } = params

      if (!fromToken.decimals || !toToken.decimals) {
        toast.error("No token decimals found for this token")
        return null
      }

      setIsSimulating(true)

      try {
        const res = await simulateSwapMutation({
          wallet_address: walletAddress,
          amountWithDecimals: BigInt(Math.floor(Number(amount) * 10 ** fromToken.decimals)),
          from_token: fromToken.address === SOL_ADDRESS ? WSOL_ADDRESS : fromToken.address,
          to_token: toToken.address === SOL_ADDRESS ? WSOL_ADDRESS : toToken.address,
          slippage: Number(slippage),
        })

        if ("error" in res) {
          let error = res.error

          if (res.error_type === "LowSolAmountForSwapException") {
            error = `Value being swapped too low, increase ${fromToken.denom ?? "amount"} amount`
          } else if (res.error_type === "LOW_SOL_AMOUNT_FOR_SWAP") {
            error = "Low SOL amount for swap"
          } else if (res.error.includes("not tradable")) {
            const errorAddress = res.error.split(" ")[2]
            const errorDenom = fromToken.address === errorAddress ? fromToken.denom : toToken.denom
            error = `${errorDenom ?? "Token"} is not tradable`
          }

          onError?.(error)
          return null
        }

        const newOutAmount = res.amount_out / 10 ** toToken.decimals
        return newOutAmount
      } catch (error) {
        console.log("Error:", error)
        onError?.("Unexpected error")
        return null
      } finally {
        setIsSimulating(false)
      }
    },
    [simulateSwapMutation]
  )

  return { runSimulation, isSimulating }
}
