import { Connection, ParsedInnerInstruction } from "@solana/web3.js"
import { toast } from "sonner"

import { SwapArgs } from "~/app/swap/_hooks/swapExecution"

import { SOL_ADDRESS, WSOL_ADDRESS } from "@shotgun/types/solana"
import { TradingPresetSettings } from "@shotgun/zustand/useSettingsStore"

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
  6000: {
    name: "EmptyRoute",
    msg: "Empty route",
  },
  6001: {
    name: "SlippageToleranceExceeded",
    msg: "Slippage tolerance exceeded",
  },
  6002: {
    name: "InvalidCalculation",
    msg: "Invalid calculation",
  },
  6003: {
    name: "MissingPlatformFeeAccount",
    msg: "Missing platform fee account",
  },
  6004: {
    name: "InvalidSlippage",
    msg: "Invalid slippage",
  },
  6005: {
    name: "NotEnoughPercent",
    msg: "Not enough percent to 100",
  },
  6006: {
    name: "InvalidInputIndex",
    msg: "Token input index is invalid",
  },
  6007: {
    name: "InvalidOutputIndex",
    msg: "Token output index is invalid",
  },
  6008: {
    name: "NotEnoughAccountKeys",
    msg: "Not Enough Account keys",
  },
  6009: {
    name: "NonZeroMinimumOutAmountNotSupported",
    msg: "Non zero minimum out amount not supported",
  },
  6010: {
    name: "InvalidRoutePlan",
    msg: "Invalid route plan",
  },
  6011: {
    name: "InvalidReferralAuthority",
    msg: "Invalid referral authority",
  },
  6012: {
    name: "LedgerTokenAccountDoesNotMatch",
    msg: "Token account doesn't match the ledger",
  },
  6013: {
    name: "InvalidTokenLedger",
    msg: "Invalid token ledger",
  },
  6014: {
    name: "IncorrectTokenProgramID",
    msg: "Token program ID is invalid",
  },
  6015: {
    name: "TokenProgramNotProvided",
    msg: "Token program not provided",
  },
  6016: {
    name: "SwapNotSupported",
    msg: "Swap not supported",
  },
  6017: {
    name: "ExactOutAmountNotMatched",
    msg: "Exact out amount doesn't match",
  },
  6018: {
    name: "SourceAndDestinationMintCannotBeTheSame",
    msg: "Source mint and destination mint cannot the same",
  },
  6019: {
    name: "InvalidMint",
    msg: "Invalid mint",
  },
  6020: {
    name: "InvalidProgramAuthority",
    msg: "Invalid program authority",
  },
  6021: {
    name: "InvalidOutputTokenAccount",
    msg: "Invalid output token account",
  },
  6022: {
    name: "InvalidFeeWallet",
    msg: "Invalid fee wallet",
  },
  6023: {
    name: "InvalidAuthority",
    msg: "Invalid authority",
  },
  6024: {
    name: "InsufficientFunds",
    msg: "Insufficient funds",
  },
  6025: {
    name: "InvalidTokenAccount",
    msg: "Invalid token account",
  },
}

type TxStatusCheckResult =
  | { status: "pending" }
  | { status: "failed"; error: string; message: string }
  | { status: "success"; inAmount: string; outAmount: string }
  | null

export const checkTransactionStatus = async (
  signature: string,
  inTokenAddress: string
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

    let inInstruction = first
    let outInstruction = last

    if (first.type === "transferChecked") {
      if (first.info.mint !== inTokenAddress) {
        inInstruction = last
        outInstruction = first
      }
    }

    const inAmount =
      "tokenAmount" in inInstruction.info
        ? inInstruction.info.tokenAmount.amount
        : inInstruction.info.amount

    const outAmount =
      "tokenAmount" in outInstruction.info
        ? outInstruction.info.tokenAmount.amount
        : outInstruction.info.amount

    return { status: "success", inAmount, outAmount }
  } catch (error) {
    return { status: "failed", error: "Transaction Failed", message: JSON.stringify(error) }
  }
}

const FEE_PERCENT = 0.01
const RENT_EXEMPTION_TOKEN_ACCOUNT = 2039280n // 0.00203928 SOL

type ArgsBase = {
  solBalance: bigint
  wSolBalance: bigint
  priorityFee: bigint
  bribe: bigint
  outputTokenBalance: bigint
  priceSol: number
  isInTokenSol: boolean
}

type Args =
  | {
      isInTokenSol: true
      solAmount: bigint
    }
  | {
      isInTokenSol: false
      tokenAmount: bigint
      tokenDecimals: number
      tokenPrice: number
    }

export function hasEnoughSolanaForTx(args: ArgsBase & Args): {
  result: boolean
  useWSol: boolean | null
} {
  const { solBalance, wSolBalance, priorityFee, bribe, outputTokenBalance, priceSol } = args
  console.log("IN_DEBUG", 0)
  let solExpected = priorityFee + bribe
  console.log("IN_DEBUG", 1)

  if (wSolBalance === 0n) {
    solExpected += RENT_EXEMPTION_TOKEN_ACCOUNT
  }
  console.log("IN_DEBUG", 2)
  if (outputTokenBalance === 0n) {
    solExpected += RENT_EXEMPTION_TOKEN_ACCOUNT
  }
  console.log("IN_DEBUG", 3)
  if (args.isInTokenSol) {
    solExpected += args.solAmount
    solExpected += BigInt(Math.floor(Number(args.solAmount) * FEE_PERCENT))
  } else {
    console.log("IN_DEBUG", 4)
    const tokenAmount = args.tokenAmount / BigInt(Math.floor(10 ** args.tokenDecimals))

    console.log("tokenAmount", tokenAmount)
    console.log("args.tokenPrice", args.tokenPrice)

    const costInUSD = BigInt(Math.floor(Number(tokenAmount) * args.tokenPrice))
    const costInSol = costInUSD / BigInt(Math.floor(priceSol))

    solExpected += BigInt(Math.floor(Number(costInSol) * FEE_PERCENT))
  }
  console.log("IN_DEBUG", 5)
  console.log("solExpected", solExpected)
  if (solBalance > solExpected) {
    return { result: true, useWSol: false }
  }

  const hasEnoughSolana = solBalance + wSolBalance > solExpected

  return { result: hasEnoughSolana, useWSol: hasEnoughSolana ? true : null }
}

type WalletBalance = Record<
  string,
  {
    balance: string
    price: number | null
  }
>

type WalletBalances = Record<string, WalletBalance>

type ValidateWalletsParams = {
  swapArgs: SwapArgs[]
  walletBalances: WalletBalances
  amount: string
  isBuy: boolean
  inDecimals?: number | null
  outDecimals?: number | null
  currentPreset: TradingPresetSettings
}

function getDecimals(
  isBuy: boolean,
  inDecimals?: number | null,
  outDecimals?: number | null
): { in: number; out: number } | null {
  if (!inDecimals) {
    toast.error("No token decimals found for the input token")
    return null
  }

  let outTokenDecimals = outDecimals

  if (isBuy && !outDecimals) {
    outTokenDecimals = 0
  }

  if (!outTokenDecimals && outTokenDecimals !== 0) {
    toast.error("No token decimals found for the output token")
    return null
  }

  return { in: inDecimals, out: outTokenDecimals }
}

export const validateWallets = ({
  swapArgs,
  walletBalances,
  amount,
  inDecimals,
  outDecimals,
  currentPreset,
  isBuy,
}: ValidateWalletsParams): { valid: SwapArgs[]; invalid: { address: string; error: string }[] } => {
  const invalidWallets: { address: string; error: string }[] = []

  const decimals = getDecimals(isBuy, inDecimals, outDecimals)

  if (!decimals) {
    toast.error("No token decimals found for the input or output token")
    return { valid: [], invalid: [] }
  }

  const solMult = 10 ** 9
  const inMult = 10 ** decimals.in
  const outMult = 10 ** decimals.out

  try {
    const validatedArgs = swapArgs.reduce((acc, arg) => {
      console.log("Wallet Balances", walletBalances)
      const inToken =
        walletBalances[arg.wallet_address]?.[
          arg.from_token.includes("So1111111111") ? SOL_ADDRESS : arg.from_token
        ]
      const outToken =
        walletBalances[arg.wallet_address]?.[
          arg.to_token.includes("So1111111111") ? SOL_ADDRESS : arg.to_token
        ]
      const solToken = walletBalances[arg.wallet_address]?.[SOL_ADDRESS]
      const wSolToken = walletBalances[arg.wallet_address]?.[WSOL_ADDRESS]

      console.log("DEBUG", 1)
      const solBalance = BigInt(Math.floor(Number(solToken?.balance ?? 0) * solMult))
      console.log("DEBUG", 2)
      const wSolBalance = BigInt(Math.floor(Number(wSolToken?.balance ?? 0) * solMult))
      console.log("DEBUG", 3)

      console.log("outToken", outToken)
      console.log("outMult", outMult)
      console.log("outToken?.balance", outToken?.balance)
      const outputTokenBalance = BigInt(Math.floor(Number(outToken?.balance ?? 0) * outMult))
      console.log("DEBUG", 4)

      const solPrice = Number(solToken?.price)
      const inTokenPrice = Number(inToken?.price)

      console.log("DEBUG", 5)
      console.log("inToken", inToken)
      console.log("inTokenPrice", inTokenPrice)
      const { result, useWSol } = hasEnoughSolanaForTx({
        solBalance,
        wSolBalance,
        priorityFee: BigInt(Math.floor(Number(currentPreset.prioFee) * solMult)),
        bribe: BigInt(Math.floor(Number(currentPreset.bribe) * solMult)),
        outputTokenBalance,
        priceSol: solPrice,
        isInTokenSol: isBuy,
        solAmount: BigInt(Math.floor(Number(amount) * solMult)),
        tokenAmount: BigInt(Math.floor(Number(amount) * inMult)),
        tokenDecimals: decimals.in,
        tokenPrice: inTokenPrice,
      })

      console.log("DEBUG", 6)
      console.log("result", result)
      if (!result) {
        invalidWallets.push({
          address: arg.wallet_address,
          error: "Not enough SOL to complete the transaction with expected fees",
        })
        return acc
      }

      return [...acc, { ...arg, useWSol }]
    }, [] as SwapArgs[])

    return { valid: validatedArgs, invalid: invalidWallets }
  } catch (error) {
    console.log("Error: wallet validation", error)
    return { valid: [], invalid: [] }
  }
}

function handleTxError(err: TxError): TxStatusCheckResult | null {
  const errorCode = err.InstructionError.find((e) => typeof e === "object" && "Custom" in e)
    ?.Custom as keyof typeof txErrorMap | undefined

  if (!errorCode) return { status: "failed", error: "Unknown Error", message: "Unknown Error" }

  return { status: "failed", error: txErrorMap[errorCode].name, message: txErrorMap[errorCode].msg }
}

function processTxInstructions(innerInstructions: ParsedInnerInstruction[]) {
  const allInstructions: InstructionInfo[] = []

  try {
    console.log("innerInstructions", innerInstructions)

    for (const innerInstruction of innerInstructions) {
      const instructions = innerInstruction.instructions.filter((i) => "parsed" in i)

      allInstructions.push(...(instructions as unknown as InstructionInfo[]))
    }
    console.log("allInstructions", allInstructions)

    console.log(
      "transfer instructions",
      allInstructions.filter(
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        (i) => i.parsed.type === "transfer" || i.parsed.type === "transferChecked"
      )
    )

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

    console.log("first", first.parsed)
    console.log("last", last.parsed)
    return { first: first.parsed, last: last.parsed }
  } catch (error) {
    console.log("Error: processTxInstructions", error, innerInstructions)
    return null
  }
}

function isInstructionValid(instruction: InstructionInfo) {
  if (instruction.parsed.type === "transfer") {
    return "amount" in instruction.parsed.info
  }

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (instruction.parsed.type === "transferChecked") {
    return "tokenAmount" in instruction.parsed.info
  }

  return false
}
