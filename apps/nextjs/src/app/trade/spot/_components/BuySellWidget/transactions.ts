import { getAssociatedTokenAddressSync, TOKEN_PROGRAM_ID } from "@solana/spl-token"
import { Connection, ParsedInnerInstruction, PublicKey } from "@solana/web3.js"
import { toast } from "sonner"

import { SwapArgs, TradingPresetSettings } from "@shotgun/types/execution"
import { SOL_ADDRESS, SOLANA_DECIMALS, WSOL_ADDRESS } from "@shotgun/types/solana"

import { TxStatus } from "~/context/TransactionsClientProvider"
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
  | { status: TxStatus.PENDING }
  | { status: TxStatus.FAILED; error: string; message: string }
  | { status: TxStatus.SUCCESS; inAmount: string; outAmount: string }
  | null

export const checkTransactionStatus = async (
  signature: string,
  inTokenAddress: string,
  outTokenAddress: string,
  walletAddress: string
): Promise<TxStatusCheckResult | null> => {
  try {
    const tx = await connection.getParsedTransaction(signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    })

    console.log("tx", tx)

    if (!tx) return { status: TxStatus.PENDING }

    if (tx.meta?.err) {
      return handleTxError(tx.meta.err as TxError)
    }

    const innerInstructions = tx.meta?.innerInstructions

    if (!innerInstructions)
      return {
        status: TxStatus.FAILED,
        error: "Missing Inner Instructions",
        message: "Missing Inner Instructions",
      }

    const amounts = extractTradeAmounts(
      innerInstructions,
      walletAddress,
      inTokenAddress,
      outTokenAddress
    )

    if (!amounts.inAmount || !amounts.outAmount)
      return {
        status: TxStatus.FAILED,
        error: "Missing amounts",
        message: "Could not extract trade amounts from transaction",
      }

    return { status: TxStatus.SUCCESS, inAmount: amounts.inAmount, outAmount: amounts.outAmount }
  } catch (error) {
    return { status: TxStatus.FAILED, error: "Transaction Failed", message: JSON.stringify(error) }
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
  solPrice: number
  isInTokenSol: boolean
}

type ArgsWithoutSolInOut = {
  isInTokenSol: false
  tokenAmount: bigint
  tokenDecimals: number
  tokenPrice: number
}

type ArgsWithSolInOut = {
  isInTokenSol: true
  solAmount: bigint
}

type Args = ArgsWithoutSolInOut | ArgsWithSolInOut

export function hasSufficientSolForTokenSwap(args: ArgsBase & ArgsWithoutSolInOut): boolean {
  const { solBalance, priorityFee, bribe, outputTokenBalance, solPrice } = args

  let solExpected = priorityFee + bribe

  if (outputTokenBalance === 0n) {
    solExpected += RENT_EXEMPTION_TOKEN_ACCOUNT
  }

  const tokenAmount = args.tokenAmount / BigInt(Math.floor(10 ** args.tokenDecimals))

  const costInUSD = BigInt(Math.floor(Number(tokenAmount) * args.tokenPrice))
  const costInSol = costInUSD / BigInt(Math.floor(solPrice))

  solExpected += BigInt(Math.floor(Number(costInSol) * FEE_PERCENT))

  return solBalance > solExpected
}

export function hasSufficientSolForSolSwap(args: ArgsBase & Args): {
  result: boolean
  useWSolBalance: boolean | null
} {
  const { solBalance, wSolBalance, priorityFee, bribe, outputTokenBalance, solPrice } = args

  let solExpected = priorityFee + bribe

  if (wSolBalance === 0n) {
    solExpected += RENT_EXEMPTION_TOKEN_ACCOUNT
  }

  if (outputTokenBalance === 0n) {
    solExpected += RENT_EXEMPTION_TOKEN_ACCOUNT
  }

  if (args.isInTokenSol) {
    solExpected += args.solAmount
    solExpected += BigInt(Math.floor(Number(args.solAmount) * FEE_PERCENT))
  } else {
    const tokenAmount = args.tokenAmount / BigInt(Math.floor(10 ** args.tokenDecimals))

    const costInUSD = BigInt(Math.floor(Number(tokenAmount) * args.tokenPrice))
    const costInSol = costInUSD / BigInt(Math.floor(solPrice))

    solExpected -=
      BigInt(Math.floor(Number(costInSol) * (1 - FEE_PERCENT))) + RENT_EXEMPTION_TOKEN_ACCOUNT
  }

  if (solBalance > solExpected) {
    return { result: true, useWSolBalance: false }
  }

  const hasEnoughSolana = solBalance + wSolBalance > solExpected

  return { result: hasEnoughSolana, useWSolBalance: hasEnoughSolana ? true : null }
}

type WalletBalance = Record<
  string,
  {
    balance: string
    price: number | null
  }
>

type WalletBalances = Record<string, WalletBalance>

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

type ValidateWalletsParams = {
  swapArgs: SwapArgs[]
  walletBalances: WalletBalances
  amount: string
  isBuy: boolean
  inDecimals?: number | null
  outDecimals?: number | null
  currentPreset: TradingPresetSettings
}

type ValidateWalletsResult = { valid: SwapArgs[]; invalid: { address: string; error: string }[] }

export const validateWithSolFees = ({
  swapArgs,
  walletBalances,
  amount,
  inDecimals,
  outDecimals,
  currentPreset,
  isBuy,
}: ValidateWalletsParams): ValidateWalletsResult => {
  const invalidWallets: { address: string; error: string }[] = []

  const decimals = getDecimals(isBuy, inDecimals, outDecimals)

  if (!decimals) {
    toast.error("No token decimals found for the input or output token")
    return { valid: [], invalid: [] }
  }

  const solMult = 10 ** SOLANA_DECIMALS
  const inMult = 10 ** decimals.in
  const outMult = 10 ** decimals.out

  function toBigInt(value: string | undefined, mult: number) {
    return BigInt(Math.floor(Number(value ?? 0) * mult))
  }

  try {
    const validatedArgs = swapArgs.reduce((acc, arg) => {
      const { wallet_address: address } = arg

      const isInTokenSol = arg.from_token.includes("So1111111111")
      const isOutTokenSol = arg.to_token.includes("So1111111111")

      const addressBalances = walletBalances[address]

      const inToken = addressBalances?.[isInTokenSol ? SOL_ADDRESS : arg.from_token]
      const outToken = addressBalances?.[isOutTokenSol ? SOL_ADDRESS : arg.to_token]
      const solToken = addressBalances?.[SOL_ADDRESS]
      const wSolToken = addressBalances?.[WSOL_ADDRESS]

      const solBalance = toBigInt(solToken?.balance, solMult)
      const wSolBalance = toBigInt(wSolToken?.balance, solMult)
      const outputTokenBalance = toBigInt(outToken?.balance, outMult)

      const args = {
        solBalance,
        wSolBalance,
        priorityFee: toBigInt(currentPreset.prioFee, solMult),
        bribe: toBigInt(currentPreset.bribe, solMult),
        outputTokenBalance,
        solPrice: Number(solToken?.price),
        isInTokenSol,
        solAmount: toBigInt(amount, solMult),
        tokenAmount: toBigInt(amount, inMult),
        tokenDecimals: decimals.in,
        tokenPrice: Number(inToken?.price),
      }

      let res = false
      let useWSol = null

      if (isInTokenSol || isOutTokenSol) {
        const { result, useWSolBalance } = hasSufficientSolForSolSwap(args)
        res = result
        useWSol = useWSolBalance ?? null
      } else {
        res = hasSufficientSolForTokenSwap({ ...args, isInTokenSol: false })
      }

      if (!res) {
        invalidWallets.push({
          address,
          error: "Low SOL balance to complete the Tx with expected fees",
        })
        return acc
      }

      return [...acc, { ...arg, useWSolBalance: useWSol }]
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

  if (!errorCode)
    return { status: TxStatus.FAILED, error: "Unknown Error", message: "Unknown Error" }

  return {
    status: TxStatus.FAILED,
    error: txErrorMap[errorCode].name,
    message: txErrorMap[errorCode].msg,
  }
}

function extractTradeAmounts(
  innerInstructions: ParsedInnerInstruction[],
  walletAddress: string,
  inTokenAddress: string,
  outTokenAddress: string
): { inAmount: string; outAmount: string } {
  const allInstructions: InstructionInfo[] = []

  for (const innerInstruction of innerInstructions) {
    const instructions = innerInstruction.instructions.filter((i) => "parsed" in i)
    allInstructions.push(...(instructions as unknown as InstructionInfo[]))
  }

  if (allInstructions.length === 0) {
    console.log("Transaction has no instructions.")
    return { inAmount: "", outAmount: "" }
  }

  // Derive ATAs for input and output tokens
  const walletPubkey = new PublicKey(walletAddress)
  const inTokenPubkey = new PublicKey(inTokenAddress)
  const outTokenPubkey = new PublicKey(outTokenAddress)

  const inputATA = getAssociatedTokenAddressSync(
    inTokenPubkey,
    walletPubkey,
    false,
    TOKEN_PROGRAM_ID
  )
  const outputATA = getAssociatedTokenAddressSync(
    outTokenPubkey,
    walletPubkey,
    false,
    TOKEN_PROGRAM_ID
  )

  let inAmount = ""
  let outAmount = ""

  for (const instruction of allInstructions) {
    if (!isInstructionValid(instruction)) continue

    const parsed = instruction.parsed
    const info = parsed.info

    if (info.source === inputATA.toBase58()) {
      inAmount = "tokenAmount" in info ? info.tokenAmount.amount : info.amount
    }

    if (info.destination === outputATA.toBase58()) {
      outAmount = "tokenAmount" in info ? info.tokenAmount.amount : info.amount
    }

    if (inAmount && outAmount) break
  }

  console.log("inAmount", inAmount)
  console.log("outAmount", outAmount)
  return { inAmount, outAmount }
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
