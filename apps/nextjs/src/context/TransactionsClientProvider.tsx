"use client"

import { createContext, ReactNode, useContext, useEffect, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { txToaster, TxToasterData } from "~/app/swap/_components/SwapToaster"
import { checkTransactionStatus } from "~/app/trade/spot/_components/BuySellWidget/transactions"

type TxInfo = {
  hash: string
  type: "buy" | "sell"
  wallet_address: string
  inToken: {
    decimals: number
    symbol: string
  }
  outToken: {
    decimals: number
    symbol: string
  }
}

const TxClientContext = createContext<{
  sendTx: (txInfo: TxInfo) => void
} | null>(null)

export const TxClientProvider = ({ children }: { children: ReactNode }) => {
  const [txs, setTxs] = useState<TxInfo[]>([])

  const queryClient = useQueryClient()

  useEffect(() => {
    if (txs.length === 0) return

    txToaster(
      new Promise<TxToasterData>((resolve, reject) => {
        const interval = setInterval(() => {
          function cleanUp(hash: string) {
            setTxs(txs.filter((t) => t.hash !== hash))
            clearInterval(interval)
          }

          async function refetchBalances(tx: TxInfo) {
            for (let i = 0; i < 10; i++) {
              await queryClient
                .refetchQueries({
                  queryKey: ["wallet-token-balances", tx.wallet_address],
                  exact: false,
                })
                .then(() => {
                  console.log(`[REFETCHING] wallet-token-balances (${i + 1}/10)`)
                })

              if (i < 9) {
                await new Promise((resolve) => setTimeout(resolve, 2000))
              }
            }
          }

          const successTxs: TxInfo[] = []

          txs.forEach((tx) => {
            void checkTransactionStatus(tx.hash).then((res) => {
              if (!res || res.status === "pending") return

              // Remove from active transactions
              // cleanUp(tx.hash)

              if (res.status === "failed") {
                reject(new Error(JSON.stringify({ hash: tx.hash, ...res })))
                cleanUp(tx.hash)
                return
              }

              successTxs.push(tx)

              resolve({
                type: tx.type,
                hash: tx.hash,
                status: "success" as const,
                inAmount: Number(res.inAmount) / 10 ** tx.inToken.decimals,
                outAmount: Number(res.outAmount) / 10 ** tx.outToken.decimals,
                inTokenSymbol: tx.inToken.symbol,
                outTokenSymbol: tx.outToken.symbol,
              })

              // Update wallet balances and portfolio data
              // Refetch 5 times with 3-second intervals
              void refetchBalances(tx)

              cleanUp(tx.hash)
            })
          })
        }, 3000)
      })
    )
  }, [queryClient, txs])

  const sendTx = (txInfo: TxInfo) => {
    setTxs([...txs, txInfo])
  }

  return <TxClientContext.Provider value={{ sendTx }}>{children}</TxClientContext.Provider>
}

const useTxClient = () => {
  const context = useContext(TxClientContext)

  if (!context) {
    throw new Error("useTxClient must be used within TxClientProvider")
  }
  return context
}

export default useTxClient
