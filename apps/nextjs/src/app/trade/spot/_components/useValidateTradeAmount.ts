import { useCallback } from "react"
import { toast } from "sonner"

import { useSolPrice } from "@shotgun/hooks"

import { invalidTransactionToaster } from "~/app/swap/_components/SwapToaster"

import { OrderType, SwapArgs } from "@shotgun/types/execution"
import { SOL_ADDRESS, SOLANA_DECIMALS, WSOL_ADDRESS } from "@shotgun/types/solana"
import { CurveStatus } from "@shotgun/types/trending"
import { useSettingsStore } from "@shotgun/zustand"

import { solanaApiBaseUrl } from "~/constants"
import { MIN_SOL_BUY_AMOUNT } from "./BuySellWidget/BuySellForm"
import { validateWithSolFees } from "./BuySellWidget/transactions"
import { toBigInt } from "./InstantTradingPanel"
import { useWalletBalancesStore } from "./useWalletBalancesStore"
import { splitSellAmountRecursive } from "./YourHoldingsTable/utils"

export type InvalidWallet = { address: string; error: string }

type ValidateReturn =
  | { success: false }
  | { success: true; validArgs: SwapArgs[]; invalidWallets: InvalidWallet[] }

const solTokenData = {
  address: WSOL_ADDRESS,
  symbol: "SOL",
  decimals: SOLANA_DECIMALS,
  price: 0,
}

type TokenData = {
  address: string
  symbol: string | null
  decimals: number | null
  price: number | null
  image?: string | null
}

type ValidateArgs = {
  wallets: string[]
  value: string
  tradeType: OrderType
  tradeMode: "fixed" | "percent"
  inTokenInfo?: TokenData
  outTokenInfo?: TokenData
  useSwapPreset?: boolean
}

const useValidateTradeAmount = (trenchType?: CurveStatus | null) => {
  const walletBalances = useWalletBalancesStore((s) => s.balances)
  const presets = useSettingsStore((s) => s.trading.presets)
  const trenchPresets = useSettingsStore((s) => s.trading.trenchPreset)
  const selectedPreset = useSettingsStore((s) => s.trading.selectedPreset)
  const activePreset = trenchType ? trenchPresets[trenchType] : selectedPreset
  const swapPreset = useSettingsStore((s) => s.swap)

  const { data: solPrice } = useSolPrice(solanaApiBaseUrl)

  return useCallback(
    (args: ValidateArgs): ValidateReturn => {
      const { value, tradeType, tradeMode, inTokenInfo, outTokenInfo, useSwapPreset, wallets } =
        args

      const inTokenData = inTokenInfo ?? solTokenData
      const outTokenData = outTokenInfo ?? solTokenData

      if (!inTokenInfo && !outTokenInfo) {
        toast.error("Token not found")
        return { success: false }
      }

      const inTokenDecimals = inTokenData.decimals

      if (inTokenDecimals === null) {
        toast.error("No token decimals found for this token")
        return { success: false }
      }

      const isBuy = tradeType === OrderType.BUY
      const numberValue = Number(value)

      if (isBuy && numberValue < MIN_SOL_BUY_AMOUNT) {
        toast.error(`Minimum ${tradeType} amount is ${MIN_SOL_BUY_AMOUNT} SOL`)
        return { success: false }
      }

      const invalidWallets: InvalidWallet[] = []
      const walletsToValidate: { wallet: string; amount: number }[] = []

      for (const address of wallets) {
        // TODO
        const inTokenBalance =
          walletBalances[address]?.[
            inTokenData.address.includes("So1111111111") ? SOL_ADDRESS : inTokenData.address
          ]
        const bal = Number(inTokenBalance?.balance ?? 0)

        if (!inTokenBalance || !bal) {
          invalidWallets.push({ address, error: `No ${inTokenData.symbol} balance` })
          continue
        }

        if (isBuy && bal < numberValue) {
          invalidWallets.push({ address, error: `Insufficient ${inTokenData.symbol} balance` })
          continue
        }

        walletsToValidate.push({ wallet: address, amount: bal })
      }

      let argsToValidate: SwapArgs[] = []

      const baseArgs = {
        from_token: inTokenData.address,
        to_token: outTokenData.address,
        useWSol: null,
      }

      if (isBuy) {
        argsToValidate = walletsToValidate.map(({ wallet }) => ({
          ...baseArgs,
          wallet_address: wallet,
          amountWithDecimals: toBigInt(numberValue, inTokenDecimals),
          preset: useSwapPreset ? swapPreset : presets[activePreset].buy,
        }))
      } else if (tradeMode === "percent") {
        const pct = numberValue / 100

        argsToValidate = walletsToValidate
          .map(({ wallet, amount }) => {
            const sellAmount = amount * pct

            const sellAmountInSol =
              (sellAmount * Number(inTokenData.price)) / (solPrice?.price ?? 0)

            if (sellAmountInSol < MIN_SOL_BUY_AMOUNT) {
              invalidWallets.push({
                address: wallet,
                error: `Minimum ${tradeType} amount is ${MIN_SOL_BUY_AMOUNT} SOL`,
              })
              return null
            }

            return {
              ...baseArgs,
              wallet_address: wallet,
              amountWithDecimals: toBigInt(sellAmount, inTokenDecimals),
              preset: presets[activePreset].sell,
            }
          })
          .filter((arg) => arg !== null)
      } else {
        const amountInToken = (numberValue / Number(inTokenData.price)) * (solPrice?.price ?? 0)

        argsToValidate = splitSellAmountRecursive(walletsToValidate, amountInToken)
          .map(({ wallet, sellAmount }) => {
            const sellAmountInSol =
              (sellAmount * Number(inTokenData.price)) / (solPrice?.price ?? 0)

            if (sellAmountInSol < MIN_SOL_BUY_AMOUNT) {
              invalidWallets.push({
                address: wallet,
                error: `Minimum ${tradeType} amount is ${MIN_SOL_BUY_AMOUNT} SOL`,
              })
              return null
            }

            return {
              ...baseArgs,
              wallet_address: wallet,
              amountWithDecimals: toBigInt(sellAmount, inTokenDecimals),
              preset: presets[activePreset].sell,
            }
          })
          .filter((arg) => arg !== null)
      }

      const { valid, invalid } = validateWithSolFees({
        swapArgs: argsToValidate,
        walletBalances,
        amount: value,
        inDecimals: inTokenDecimals,
        outDecimals: outTokenData.decimals,
        currentPreset: useSwapPreset ? swapPreset : presets[activePreset].buy,
        isBuy,
        isInTokenSol: inTokenData.address.includes("So1111111111"),
      })

      const allInvalidWallets = [...invalidWallets, ...invalid]

      if (!valid.length) {
        invalidTransactionToaster(allInvalidWallets)
        return { success: false }
      }

      return { success: true, validArgs: valid, invalidWallets: allInvalidWallets }
    },
    [walletBalances, swapPreset, presets, activePreset, solPrice?.price]
  )
}

export default useValidateTradeAmount
