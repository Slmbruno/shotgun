import { Connection, ParsedInnerInstruction } from "@solana/web3.js"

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

type TxError = {
  InstructionError: (number | { Custom: number })[]
}

const txErrorMap = {
  6001: {
    name: "Slippage Tolerance Exceeded",
    msg: "Try higher fixed slippage or try dynamicSlippage",
  },
  6008: {
    name: "Not Enough Account Keys",
    msg: "Likely modified swap transaction causing missing account keys",
  },
  6014: {
    name: "Incorrect Token Program ID",
    msg: "Likely attempted to take platform fees on a Token2022 token (This is also 0x177e)",
  },
  6017: {
    name: "Exact Out Amount Not Matched",
    msg: "Similar to slippage",
  },
}

type TxStatusCheckResult =
  | { status: "pending" }
  | { status: "failed"; error: string; message: string }
  | { status: "success"; inAmount: string; outAmount: string }
  | null

export const checkTransactionStatus = async (
  signature: string
): Promise<TxStatusCheckResult | null> => {
  try {
    const tx = await connection.getParsedTransaction(signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    })

    console.log("tx", tx)

    if (!tx) return { status: "pending" }

    if (tx.meta?.err) {
      return handleTxError(tx.meta.err as TxError)
    }

    const innerInstructions = tx.meta?.innerInstructions

    if (!innerInstructions)
      return {
        status: "failed",
        error: "Missing Inner Instructions",
        message: "Missing Inner Instructions",
      }

    const instructions = processTxInstructions(innerInstructions)

    if (!instructions)
      return { status: "failed", error: "Missing Instruction", message: "Missing Instruction" }

    const first = instructions.first
    const last = instructions.last

    const inAmount = "tokenAmount" in first.info ? first.info.tokenAmount.amount : first.info.amount
    const outAmount = "tokenAmount" in last.info ? last.info.tokenAmount.amount : last.info.amount

    return { status: "success", inAmount, outAmount }
  } catch (error) {
    return { status: "failed", error: "GetParsedTransactionError", message: JSON.stringify(error) }
  }
}

const FEE_PERCENT = 0.01
const RENT_EXEMPTION_TOKEN_ACCOUNT = 2039280 // 0.00203928 SOL

type ArgsBase = {
  solBalance: number
  wsolBalance: number
  priorityFee: number
  bribe: number
  outputTokenBalance: number
  priceSol: number
  buyWithSol: boolean
}

type Args =
  | {
      buyWithSol: true
      solAmount: number
    }
  | {
      buyWithSol: false
      tokenAmount: number
      tokenDecimals: number
      tokenPrice: number
    }

export function hasEnoughSolanaForTx(args: ArgsBase & Args): boolean {
  const { solBalance, wsolBalance, priorityFee, bribe, outputTokenBalance, priceSol } = args

  let solExpected = priorityFee + bribe

  if (wsolBalance == 0) {
    solExpected += RENT_EXEMPTION_TOKEN_ACCOUNT
  }

  if (outputTokenBalance == 0) {
    solExpected += RENT_EXEMPTION_TOKEN_ACCOUNT
  }

  if (args.buyWithSol) {
    solExpected += args.solAmount
    solExpected += Math.floor(args.solAmount * FEE_PERCENT)
  } else {
    const tokenAmount = args.tokenAmount / 10 ** args.tokenDecimals
    const costInUSD = tokenAmount * args.tokenPrice
    const costInSol = costInUSD / priceSol

    solExpected += Math.floor(costInSol * FEE_PERCENT)
  }

  return solBalance + wsolBalance > solExpected
}

function handleTxError(err: TxError): TxStatusCheckResult | null {
  const errorCode = err.InstructionError.find((e) => typeof e === "object" && "Custom" in e)
    ?.Custom as keyof typeof txErrorMap | undefined

  if (!errorCode) return { status: "failed", error: "Unknown Error", message: "Unknown Error" }

  return { status: "failed", error: txErrorMap[errorCode].name, message: txErrorMap[errorCode].msg }
}

function processTxInstructions(innerInstructions: ParsedInnerInstruction[]) {
  const allInstructions: InstructionInfo[] = []

  for (const innerInstruction of innerInstructions) {
    const instructions = innerInstruction.instructions.filter((i) => "parsed" in i)

    console.log("instructions", instructions)
    allInstructions.push(...(instructions as unknown as InstructionInfo[]))
  }

  console.log("allInstructions", allInstructions)

  if (allInstructions.length === 0) {
    console.log("Transaction has no instructions.")
    return null
  }

  let first: InstructionInfo | null = null

  for (const instruction of allInstructions) {
    if (isInstructionValid(instruction)) {
      first = instruction
      break
    }
  }

  let last: InstructionInfo | null = null

  for (let i = allInstructions.length - 1; i >= 0; i--) {
    const instruction = allInstructions[i]

    if (!instruction) continue

    if (isInstructionValid(instruction)) {
      last = instruction
      break
    }
  }

  if (!first?.parsed || !last?.parsed) {
    throw new Error("Missing Instruction")
  }

  return { first: first.parsed, last: last.parsed }
}

function isInstructionValid(instruction: InstructionInfo) {
  if (instruction.parsed.type === "transfer") {
    return true
  }

  if ((instruction.parsed as ParsedInfo).type === "transferChecked") {
    return true
  }
}
