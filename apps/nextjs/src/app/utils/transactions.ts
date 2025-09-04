import { Connection } from "@solana/web3.js"
import { toast } from "sonner"

import { env } from "~/env"

const connection = new Connection(env.NEXT_PUBLIC_SOLANA_RPC_URL, "confirmed")

type TxStatusCheckResult =
  | { status: "pending" }
  | { status: "failed"; error: string; message: string }
  | { status: "success" }
  | null

export const checkTransactionStatus = async (
  signature: string
): Promise<TxStatusCheckResult | null> => {
  try {
    console.log("checking transaction status", signature)
    const tx = await connection.getParsedTransaction(signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    })
    console.log("tx", tx)

    if (!tx) return { status: "pending" }

    if (tx.meta?.err) {
      return { status: "failed", error: "Transaction Failed", message: JSON.stringify(tx.meta.err) }
    }

    const innerInstructions = tx.meta?.innerInstructions

    if (!innerInstructions)
      return {
        status: "failed",
        error: "Missing Inner Instructions",
        message: "Missing Inner Instructions",
      }

    return { status: "success" }
  } catch (error) {
    return { status: "failed", error: "GetParsedTransactionError", message: JSON.stringify(error) }
  }
}

type TosterTexts = {
  loadingToastText: string
  successToastText: string
  failedToastText: string
  mixedToastText: string
}

const confirmTransactionStatus = async (
  signatures: string[],
  results: { signature: string; status: "success" | "failed" | "pending" }[]
): Promise<void> => {
  const promises = signatures.map(async (signature, index) => {
    const result = results[index]
    if (!result || result.status !== "pending") return
    const txResult = await checkTransactionStatus(signature)
    if (txResult?.status === "success") {
      result.status = "success"
    } else if (txResult?.status === "failed") {
      result.status = "failed"
    }
  })

  await Promise.all(promises)
}
export const confirmTransactionsToaster = async (
  signatures: string[],
  tosterTexts: TosterTexts,
  timeoutMs = 15000,
  checkIntervalMs = 1000
): Promise<void> => {
  if (signatures.length === 0) return

  const id = toast.loading(tosterTexts.loadingToastText, { duration: Infinity })

  try {
    const startTime = Date.now()
    const results: { signature: string; status: "success" | "failed" | "pending" }[] =
      signatures.map((sig) => ({ signature: sig, status: "pending" }))

    while (Date.now() - startTime < timeoutMs) {
      await confirmTransactionStatus(signatures, results)
      if (results.every((r) => r.status !== "pending")) break
      await new Promise((r) => setTimeout(r, checkIntervalMs))
    }

    for (const r of results) if (r.status === "pending") r.status = "failed"

    const successCount = results.filter((r) => r.status === "success").length
    const failedCount = results.length - successCount

    if (successCount === signatures.length) {
      toast.success(tosterTexts.successToastText, { id, duration: 1200 })
    } else if (failedCount === signatures.length) {
      toast.error(tosterTexts.failedToastText, { id, duration: 1200 })
    } else {
      toast.error(tosterTexts.mixedToastText, { id, duration: 1200 })
    }
  } catch {
    toast.error(tosterTexts.failedToastText, { id, duration: 1200 })
  }
}
