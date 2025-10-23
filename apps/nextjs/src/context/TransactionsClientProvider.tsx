"use client"

import { createContext, ReactNode, useCallback, useContext, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { BatchToast, invalidTransactionToaster } from "~/app/swap/_components/SwapToaster"
import { checkTransactionStatus } from "~/app/trade/spot/_components/BuySellWidget/transactions"
import { InvalidWallet } from "~/app/trade/spot/_components/useValidateTradeAmount"

import { OrderType } from "@shotgun/types/execution"

import { useCountdownTimerContext } from "./CountdownTimerContext"

export enum TxStatus {
  PENDING = "pending",
  FAILED = "failed",
  SUCCESS = "success",
}

type TokenInfo = {
  address: string
  symbol: string | null
  image?: string | null
}

export type TxInfo = {
  hash: string
  type: OrderType
  wallet_address: string
  inToken: TokenInfo
  outToken: TokenInfo
  status: TxStatus
  error?: string
  name?: string
}

export type Batch = {
  id: string
  txs: TxInfo[]
  solAmount: number
  createdAt: number
  invalidWallets: InvalidWallet[]
}

type SendTxBatchProps = {
  txs: TxInfo[]
  type: OrderType
  solAmount: number
  inTokenInfo: TokenInfo
  outTokenInfo: TokenInfo
  invalidWallets: InvalidWallet[]
}

const TxClientContext = createContext<{
  sendTxBatch: (props: SendTxBatchProps) => void
} | null>(null)

const POLL_INTERVAL = 500
const TX_TIMEOUT = 10_000
const DISMISS_DELAY = 3_000

export const TxClientProvider = ({ children }: { children: ReactNode }) => {
  const batchesRef = useRef<Batch[]>([])

  const queryClient = useQueryClient()
  const { completeFirstTrade, isActive } = useCountdownTimerContext()

  const timersRef = useRef<
    Record<
      string,
      { intervals: Record<string, NodeJS.Timeout>; timeouts: Record<string, NodeJS.Timeout> }
    >
  >({})

  const updateToast = useCallback((batch: Batch) => {
    toast.custom(() => <BatchToast batch={batch} />, {
      id: batch.id,
      duration: Infinity,
      position: "top-center",
    })
  }, [])

  const dismissBatch = useCallback((id: string) => {
    toast.dismiss(id)
    const timers = timersRef.current[id]
    if (timers) {
      Object.values(timers.intervals).forEach(clearInterval)
      Object.values(timers.timeouts).forEach(clearTimeout)
      delete timersRef.current[id]
    }
    batchesRef.current = batchesRef.current.filter((b) => b.id !== id)
  }, [])

  const checkIfBatchIsComplete = useCallback(
    (batchId: string) => {
      const batch = batchesRef.current.find((b) => b.id === batchId)
      console.log("checkIfBatchIsComplete", batch)
      if (!batch || batch.txs.some((tx) => tx.status === TxStatus.PENDING)) return
      if (isActive && batch.txs.some((tx) => tx.status === TxStatus.SUCCESS)) {
        completeFirstTrade()
      }
      console.log("clearing batch", batch)
      setTimeout(() => dismissBatch(batch.id), DISMISS_DELAY)
    },
    [isActive, completeFirstTrade, dismissBatch]
  )

  const updateTxStatus = useCallback(
    (batchId: string, txHash: string, status: TxStatus, error?: string) => {
      const batch = batchesRef.current.find((b) => b.id === batchId)
      if (!batch) return

      const tx = batch.txs.find((t) => t.hash === txHash)
      if (!tx || tx.status !== TxStatus.PENDING) return

      tx.status = status
      if (error) tx.error = error

      updateToast(batch)
      checkIfBatchIsComplete(batchId)

      if (status === TxStatus.SUCCESS) {
        void queryClient.invalidateQueries({ queryKey: ["tx", txHash] })
      }
    },
    [updateToast, checkIfBatchIsComplete, queryClient]
  )

  const startPolling = useCallback(
    (batchId: string, tx: TxInfo) => {
      const timers = timersRef.current[batchId]
      if (!timers || timers.intervals[tx.hash]) return

      const clearTxTimers = () => {
        if (timers.intervals[tx.hash]) {
          clearInterval(timers.intervals[tx.hash])
          delete timers.intervals[tx.hash]
        }
        if (timers.timeouts[tx.hash]) {
          clearTimeout(timers.timeouts[tx.hash])
          delete timers.timeouts[tx.hash]
        }
      }

      const checkStatus = async () => {
        const res = await checkTransactionStatus(
          tx.hash,
          tx.inToken.address,
          tx.outToken.address,
          tx.wallet_address
        )
        if (!res || res.status === TxStatus.PENDING) return

        clearTxTimers()
        updateTxStatus(batchId, tx.hash, res.status, "error" in res ? res.message : undefined)
      }

      void checkStatus()
      timers.intervals[tx.hash] = setInterval(() => void checkStatus(), POLL_INTERVAL)
      timers.timeouts[tx.hash] = setTimeout(() => {
        clearTxTimers()
        updateTxStatus(batchId, tx.hash, TxStatus.FAILED, "TransactionTimeout")
      }, TX_TIMEOUT)
    },
    [updateTxStatus]
  )

  const sendTxBatch = useCallback(
    (props: SendTxBatchProps) => {
      const { txs, type, solAmount, inTokenInfo, outTokenInfo, invalidWallets } = props

      if (txs.length === 0) {
        invalidTransactionToaster(invalidWallets)
        return
      }

      const id = `tx-batch-${crypto.randomUUID()}`

      const allTxs: TxInfo[] = [
        ...txs,
        ...invalidWallets.map((w) => ({
          hash: w.address,
          type,
          wallet_address: w.address,
          inToken: inTokenInfo,
          outToken: outTokenInfo,
          status: TxStatus.FAILED as const,
          error: w.error,
        })),
      ]

      const batch: Batch = {
        id,
        txs: allTxs,
        solAmount,
        invalidWallets,
        createdAt: Date.now(),
      }

      batchesRef.current = [...batchesRef.current, batch]
      timersRef.current[id] = { intervals: {}, timeouts: {} }

      updateToast(batch)

      batch.txs.forEach((tx) => {
        if (tx.status === TxStatus.PENDING) startPolling(id, tx)
      })
    },
    [updateToast, startPolling]
  )

  return <TxClientContext.Provider value={{ sendTxBatch }}>{children}</TxClientContext.Provider>
}

const useTxClient = () => {
  const context = useContext(TxClientContext)
  if (!context) {
    throw new Error("useTxClient must be used within TxClientProvider")
  }
  return context
}

export default useTxClient
