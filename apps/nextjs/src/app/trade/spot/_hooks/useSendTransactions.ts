import { useCallback } from "react"

import { InvalidWallet } from "../_components/InstantTradingPanel"

import { OrderType, SwapArgs } from "@shotgun/types/execution"
import { WSOL_ADDRESS } from "@shotgun/types/solana"

import useTxClient, { TxInfo, TxStatus } from "~/context/TransactionsClientProvider"
import useBatchSwapMutation from "./useBatchSwapMutation"

export type TxTokenInfo = {
  address: string
  symbol: string | null
  image?: string | null
}

const solTokenInfo: TxTokenInfo = {
  address: WSOL_ADDRESS,
  symbol: "SOL",
  image: "/Solana.svg",
}

type SendTransactionsProps = {
  validArgs: SwapArgs[]
  invalidWallets: InvalidWallet[]
  orderType: OrderType
  txSolAmount: number
  inTokenInfo?: TxTokenInfo
  outTokenInfo?: TxTokenInfo
}
const useSendTransactions = () => {
  const { sendTxBatch } = useTxClient()
  const batchSwapMutation = useBatchSwapMutation()

  return useCallback(
    async (args: SendTransactionsProps) => {
      const { validArgs, invalidWallets, orderType, txSolAmount, inTokenInfo, outTokenInfo } = args

      const inTokenData = inTokenInfo ?? solTokenInfo
      const outTokenData = outTokenInfo ?? solTokenInfo

      try {
        const res = await batchSwapMutation.mutateAsync(validArgs)
        console.log("res", res)

        const invalidResWallets: InvalidWallet[] = []

        const txsToSend: TxInfo[] = res
          .map((entry) => {
            if (entry.hash === null) {
              invalidResWallets.push({
                address: entry.wallet_address,
                error: entry.error ?? "Swap failed",
              })
              return null
            }

            return {
              type: orderType,
              hash: entry.hash,
              status: TxStatus.PENDING,
              wallet_address: entry.wallet_address,
              inToken: inTokenData,
              outToken: outTokenData,
            }
          })
          .filter((tx) => tx !== null)

        sendTxBatch({
          txs: txsToSend,
          type: orderType,
          solAmount: txSolAmount,
          inTokenInfo: inTokenData,
          outTokenInfo: outTokenData,
          invalidWallets: [...invalidWallets, ...invalidResWallets],
        })
      } catch (error) {
        console.log("Error: batch swap", error)
      }
    },
    [batchSwapMutation, sendTxBatch]
  )
}

export default useSendTransactions
