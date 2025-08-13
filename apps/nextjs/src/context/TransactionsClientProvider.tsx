"use client"

import { createContext, ReactNode, useContext, useEffect, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { txToaster, TxToasterData } from "~/app/swap/_components/SwapToaster"
import { checkTransactionStatus } from "~/app/trade/spot/_components/BuySellWidget/transactions"

const TimeoutError = (tx: TxInfo) =>
  new Error(
    JSON.stringify({
      hash: tx.hash,
      status: "failed",
      error: "TransactionTimeout",
      message: "Transaction timed out after 10 seconds.",
    })
  )

type TxInfo = {
  hash: string
  type: "buy" | "sell"
  wallet_address: string
  inToken: {
    address: string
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

    txs.forEach((tx) => {
      // Check if this transaction already has an active promise/toaster instance
      // This prevents creating multiple toasters for the same pending transaction
      const existingPromise = queryClient.getQueryData(["txToaster", tx.hash])

      if (existingPromise) return

      const txPromise = new Promise<TxToasterData>((resolve, reject) => {
        const startTime = Date.now()

        let intervalId: NodeJS.Timeout | null = null
        let timeoutId: NodeJS.Timeout | null = null

        const cleanUp = (hash: string) => {
          if (intervalId) {
            clearInterval(intervalId)
            intervalId = null
          }

          if (timeoutId) {
            clearTimeout(timeoutId)
            timeoutId = null
          }

          setTxs((prevTxs) => prevTxs.filter((t) => t.hash !== hash))

          void queryClient.invalidateQueries({ queryKey: ["txToaster", hash], exact: true })
        }

        const refetchBalances = async (tx: TxInfo) => {
          for (let i = 0; i < 10; i++) {
            await queryClient
              .invalidateQueries({
                queryKey: ["wallet-token-balances", tx.wallet_address],
                exact: true,
              })
              .then(() => {
                console.log(`[REFETCHING] wallet-token-balances (${i + 1}/10)`)
              })

            if (i < 9) {
              await new Promise((resolve) => setTimeout(resolve, 2000))
            }
          }
        }

        const checkStatus = async () => {
          const res = await checkTransactionStatus(tx.hash, tx.inToken.address)

          if (!res || res.status === "pending") {
            // Check for timeout if still pending
            if (Date.now() - startTime >= 10000) {
              reject(TimeoutError(tx))
              cleanUp(tx.hash)
              return
            }
            return // Still pending, continue checking
          }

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

          void refetchBalances(tx)

          cleanUp(tx.hash)
        }

        void checkStatus()

        intervalId = setInterval(() => void checkStatus(), 3000)

        timeoutId = setTimeout(() => {
          if (intervalId) {
            reject(TimeoutError(tx))
            cleanUp(tx.hash)
          }
        }, 10_000)
      })

      queryClient.setQueryData(["txToaster", tx.hash], txPromise)

      txToaster(txPromise, tx.hash, txs.indexOf(tx), txs.length)
    })
  }, [queryClient, txs])

  const sendTx = (txInfo: TxInfo) => {
    setTxs((prevTxs) => [...prevTxs, txInfo])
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
