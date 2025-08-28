import { useMemo, useState } from "react"

import { SwapArgs } from "~/app/swap/_hooks/swapExecution"
import { WalletBalances } from "node_modules/@shotgun/hooks/src/spot/useGetWalletBalancesQuery"

import { Button, Input } from "~/components/ui"

import { TokenInfo } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"
import { TradingPresetSettings } from "@shotgun/zustand/useSettingsStore"

import { useUserPendingLimitOrders } from "../SpotLimitOrdersTable/utils"
import { onLimitOrder } from "./utils"

export const submitOrderButton = (
  isMigrating: boolean,
  isInputValid: string,
  tradeType: "buy" | "sell",
  limitMktCap: string,
  currentMktCap: number,
  tokenSymbol: string
): { label: string; disabled: boolean } => {
  if (isMigrating) return { label: "Migrating", disabled: true }
  if (isInputValid !== "") return { label: isInputValid, disabled: true }

  const action = tradeType === "sell" ? "Sell" : "Buy"
  const sym = tokenSymbol
  const mcNum = Number(limitMktCap || currentMktCap || 0)

  return {
    label: `${action} ${sym} @ $${formatAmount(Math.max(0, mcNum), { decimals: 0, abbreviate: true })} MC`,
    disabled: false, // ignore simulation validity for Limit label
  }
}

export const LimitOrderForm = ({
  tokenInfo,
  tradeType,
  swapArgs,
  isMigrating,
  isInputValid,
  buyAmount,
  sellAmount,
  currentPreset,
  walletBalances,
}: {
  tokenInfo: TokenInfo | undefined
  tradeType: "buy" | "sell"
  swapArgs: React.RefObject<SwapArgs[] | null>
  isMigrating: boolean
  isInputValid: string
  buyAmount: string
  sellAmount: string
  currentPreset: TradingPresetSettings
  walletBalances: WalletBalances | undefined
}) => {
  const authToken = useAccountStore((s) => s.authToken)
  const { refetch } = useUserPendingLimitOrders(authToken)
  const refetchUserLimitOrders = refetch
  const currentMktCap: number = useMemo(() => {
    return tokenInfo?.pool.market_cap ?? 0
  }, [tokenInfo])

  const [limitMktCap, setLimitMktCap] = useState<string>(Math.floor(currentMktCap).toString())
  const [limitMktCapPct, setLimitMktCapPct] = useState<string>("0")
  const submitButton = useMemo(() => {
    return submitOrderButton(
      isMigrating,
      isInputValid,
      tradeType,
      limitMktCap,
      currentMktCap,
      tokenInfo?.metadata.symbol ?? ""
    )
  }, [isMigrating, isInputValid, tradeType, limitMktCap, currentMktCap, tokenInfo?.metadata.symbol])

  return (
    <div className="mt-4 px-3">
      <div className="bg-border/50 mb-4 rounded-md border p-3">
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <p className="text-foreground-secondary text-xs">MKT CAP</p>
            <span className="text-foreground-tertiary text-xs">$</span>
          </div>

          <div className="mt-2">
            <Input
              type="number"
              value={limitMktCap}
              placeholder={currentMktCap.toString()}
              onChange={(e) => {
                const mktCap = Math.floor(Number(e.target.value.replace(/[^0-9.]/g, ""))).toString()
                setLimitMktCap(mktCap)
              }}
            />
          </div>

          <div className="mt-3 flex items-center gap-2">
            <span className="text-foreground-tertiary text-xs">-100%</span>

            <input
              type="range"
              min={-100}
              max={100}
              step={1}
              value={Number(limitMktCapPct) || 0}
              onChange={(e) => {
                const pctNum = Number(e.target.value)
                const mktCapPct = pctNum > 100 ? "100" : e.target.value
                const mktCap = Math.floor(currentMktCap * (1 + pctNum / 100)).toString()
                setLimitMktCapPct(mktCapPct)
                setLimitMktCap(mktCap)
              }}
              className="flex-1"
            />

            <span className="text-foreground-tertiary text-xs">+100%</span>

            <div className="w-20">
              <Input
                type="number"
                value={Number.isFinite(Number(limitMktCapPct)) ? limitMktCapPct : 0}
                onChange={(e) => {
                  const pctNum = Number(e.target.value)
                  const mktCapPct = pctNum < -100 ? "-100" : e.target.value
                  const mkCap = Math.floor(currentMktCap * (1 + pctNum / 100))
                  setLimitMktCapPct(mktCapPct)
                  setLimitMktCap(mkCap < 0 ? "0" : mkCap.toString())
                }}
              />
            </div>
          </div>

          <div className="mt-4">
            <Button
              className={cn("w-full text-black transition-colors")}
              variant={tradeType === "sell" ? "destructive" : "positive"}
              onClick={async () => {
                await onLimitOrder(
                  limitMktCap,
                  currentMktCap,
                  swapArgs,
                  tokenInfo,
                  tradeType,
                  buyAmount,
                  sellAmount,
                  currentPreset,
                  walletBalances,
                  authToken
                )
                await refetchUserLimitOrders()
              }}
              disabled={submitButton.disabled}
            >
              {submitButton.label}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LimitOrderForm
