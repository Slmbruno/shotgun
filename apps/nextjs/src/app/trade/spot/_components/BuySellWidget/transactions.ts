import { Connection } from "@solana/web3.js"

import { env } from "~/env"

const connection = new Connection(env.NEXT_PUBLIC_SOLANA_RPC_URL, "confirmed")

type ParsedInfo =
  | {
      info: {
        authority: string
        destination: string
        mint: string
        source: string
        tokenAmount: {
          amount: string
        }
      }
      type: "transferChecked"
    }
  | {
      info: {
        amount: string
        authority: string
        destination: string
        source: string
      }
      type: "transfer"
    }

type InstructionInfo = {
  parsed: ParsedInfo
  program: string
  programId: string
  stackHeight: number
}

// TODO: remove debug console.logs
export const checkTransactionStatus = async (signature: string) => {
  try {
    try {
      const tx = await connection.getParsedTransaction(signature, "confirmed")
      console.log("tx", tx)
      if (!tx) {
        console.log("Transaction not found or still processing.")
        return { status: "pending" }
      }

      if (tx.meta?.err) {
        console.log("Transaction failed:", tx.meta.err)
        return { status: "failed" }
      }

      const allInstructions: InstructionInfo[] = []

      for (const innerInstruction of tx.meta?.innerInstructions ?? []) {
        const instructions = innerInstruction.instructions.filter((i) => "parsed" in i)

        console.log("instructions", instructions)
        allInstructions.push(...(instructions as unknown as InstructionInfo[]))
      }

      console.log("allInstructions", allInstructions)

      if (allInstructions.length === 0) {
        console.log("Transaction has no instructions.")
        return { status: "no instructions" }
      }

      let firstInstruction = null
      for (const instruction of allInstructions) {
        if (instruction.parsed.type === "transfer") {
          firstInstruction = instruction
          break
        }

        if ((instruction.parsed as ParsedInfo).type === "transferChecked") {
          firstInstruction = instruction
          break
        }
      }

      const lastInstruction = allInstructions[allInstructions.length - 1]

      if (!firstInstruction || !lastInstruction) {
        throw new Error("Missing Instruction")
      }

      const firstParsed = firstInstruction.parsed
      const lastParsed = lastInstruction.parsed

      const inAmount =
        "tokenAmount" in firstParsed.info
          ? firstParsed.info.tokenAmount.amount
          : firstParsed.info.amount
      const outAmount =
        "tokenAmount" in lastParsed.info
          ? lastParsed.info.tokenAmount.amount
          : lastParsed.info.amount

      return { status: "confirmed", inAmount, outAmount }
    } catch (error) {
      console.error("Error fetching transaction:", error)
      return { status: "error" }
    }
  } catch (error) {
    console.error("Error checking transaction status:", error)
    return { status: "error" }
  }
}

// Function to check transaction commitment level
export const checkTransactionCommitment = async (signature: string) => {
  try {
    const response = await connection.getSignatureStatus(signature, {
      searchTransactionHistory: true,
    })

    if (!response.value) {
      return { status: "not_found", commitment: null }
    }

    const { confirmationStatus, confirmations, err, slot } = response.value

    if (err) {
      return {
        status: "failed",
        commitment: confirmationStatus || null,
        error: err,
      }
    }

    return {
      status: "success",
      commitment: confirmationStatus, // 'processed' | 'confirmed' | 'finalized'
      confirmations,
      slot,
    }
  } catch (error) {
    console.error("Error checking transaction commitment:", error)
    return { status: "error", commitment: null, error }
  }
}
