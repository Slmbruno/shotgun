"use client"

import { createContext, ReactNode, useContext, useEffect, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { txToaster, TxToasterData } from "~/app/swap/_components/SwapToaster"
import { checkTransactionStatus } from "~/app/trade/spot/_components/BuySellWidget/transactions"

type TxInfo = {
  hash: string
  type: "buy" | "sell"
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

              resolve({
                type: tx.type,
                hash: tx.hash,
                status: "success" as const,
                inAmount: Number(res.inAmount) / 10 ** tx.inToken.decimals,
                outAmount: Number(res.outAmount) / 10 ** tx.outToken.decimals,
                inTokenSymbol: tx.inToken.symbol,
                outTokenSymbol: tx.outToken.symbol,
              })

              // Update wallet balances
              void queryClient.invalidateQueries({
                queryKey: ["get-solana-wallet-token-balances"],
              })

              cleanUp(tx.hash)
            })
          })
        }, 2000)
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
