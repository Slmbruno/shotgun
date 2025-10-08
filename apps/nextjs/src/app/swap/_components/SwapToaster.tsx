import { useRouter } from "next/navigation"
import { CheckCircle, CircleAlert, CircleCheckBig, LoaderIcon, Wallet, XCircle } from "lucide-react"
import { toast } from "sonner"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import Loader from "~/components/Loader"
import { Image, Separator } from "~/components/ui"
import { ToasterCloseButton, ToasterWrapper } from "~/components/ui/Toaster"

import { OrderType } from "@shotgun/types/execution"
import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount, formatSolAmount } from "@shotgun/utils/format"

import { Batch, TxInfo, TxStatus } from "~/context/TransactionsClientProvider"

type TxToasterSuccessData = {
  status: "success"
  type: OrderType
  hash: string
  inAmount?: number | null
  outAmount?: number | null
  inTokenSymbol?: string
  outTokenSymbol?: string
  inTokenImage?: string
  outTokenImage?: string
}

type TxToasterFailedData = {
  status: "failed"
  error: string
  hash: string
  message: string
}

export type TxToasterData = TxToasterSuccessData | TxToasterFailedData | null

export function txSubmittedToaster(hash: string) {
  return toast.custom(
    (t) => (
      <ToasterWrapper>
        <div className="flex justify-between">
          <div className="space-y-2">
            <p className="text-base font-semibold">Transaction Submitted</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <CircleCheckBig className="stroke-positive shrink-0" size={16} aria-hidden="true" />
          <a
            target="_blank"
            rel="noreferrer noopener"
            href={`https://solscan.io/tx/${hash}`}
            className="text-foreground-tertiary! hover:text-foreground! underline!"
          >
            View Transaction
          </a>
        </div>

        <ToasterCloseButton toastId={t} />
      </ToasterWrapper>
    ),
    { position: "top-center" }
  )
}

const InvalidTransactionToaster = ({
  invalidWallets,
  toastId,
}: {
  invalidWallets: { address: string; error: string }[]
  toastId: string | number
}) => {
  const { spotWallets } = useWalletDataClient()

  const invalidWalletsWithNames = invalidWallets.map((wallet) => {
    const spotWallet = spotWallets.find((spotWallet) => spotWallet.address === wallet.address)

    return {
      ...wallet,
      name: spotWallet?.wallet_name,
    }
  })

  return (
    <ToasterWrapper className="gap-2!">
      <div className="flex items-center gap-2">
        <CircleAlert className="stroke-primary-red shrink-0" size={16} />

        {invalidWalletsWithNames.length > 1 ? (
          <p>Invalid Transaction{invalidWalletsWithNames.length > 1 ? "s" : ""}</p>
        ) : (
          <p>{invalidWallets[0]?.error}</p>
        )}
      </div>

      {invalidWalletsWithNames.length > 1 && (
        <>
          <Separator />
          <div className="flex flex-col gap-1">
            {invalidWalletsWithNames.map((wallet) => (
              <div
                key={wallet.address}
                className="bg-border-secondary/30 flex flex-col gap-1 rounded px-1.5 py-1"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Wallet size={12} className="stroke-foreground-tertiary shrink-0" />
                    <p className="text-foreground-secondary shrink-0">
                      {wallet.name ?? formatAddress(wallet.address)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <p className="text-primary-red">Failed</p>
                    <XCircle className="stroke-primary-red shrink-0" size={12} />
                  </div>
                </div>

                <p className="text-foreground-tertiary font-normal">{wallet.error}</p>
              </div>
            ))}
          </div>
        </>
      )}

      <ToasterCloseButton toastId={toastId} />
    </ToasterWrapper>
  )
}

export function invalidTransactionToaster(invalidWallets: { address: string; error: string }[]) {
  return toast.custom(
    (t) => <InvalidTransactionToaster invalidWallets={invalidWallets} toastId={t} />,
    {
      position: "top-center",
    }
  )
}

type WalletTradeToastProps = {
  displayName: string
  solAmount: number
  symbol: string
  tokenAddress: string
  tokenImage?: string | null
  type: OrderType
  toastId: string | number
  emoji?: string
}

const TxRow = ({ tx }: { tx: TxInfo }) => {
  return (
    <div className="bg-border-secondary/30 flex flex-col gap-1 rounded px-1.5 py-1">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Wallet size={12} className="stroke-foreground-tertiary shrink-0" />
          <p className="text-foreground-secondary shrink-0">
            {tx.name ?? formatAddress(tx.wallet_address)}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <p
            className={cn("capitalize", {
              "text-primary-green": tx.status === TxStatus.SUCCESS,
              "text-primary-red": tx.status === TxStatus.FAILED,
              "text-foreground-tertiary": tx.status === TxStatus.PENDING,
            })}
          >
            {tx.status}
          </p>

          {tx.status === TxStatus.PENDING ? (
            <LoaderIcon size={12} className="stroke-foreground-tertiary animate-spin" />
          ) : tx.status === TxStatus.FAILED ? (
            <XCircle className="stroke-primary-red shrink-0" size={12} />
          ) : (
            <CheckCircle className="stroke-primary-green shrink-0" size={12} />
          )}
        </div>
      </div>

      {tx.status === TxStatus.FAILED && (
        <p className="text-foreground-tertiary font-normal">{tx.error ?? tx.status}</p>
      )}
    </div>
  )
}

export const BatchToast = ({ batch }: { batch: Batch }) => {
  const total = batch.txs.length
  const success = batch.txs.filter((tx) => tx.status === TxStatus.SUCCESS).length
  const failed = batch.txs.filter((tx) => tx.status === TxStatus.FAILED).length
  const pending = total - success - failed

  const { spotWallets } = useWalletDataClient()

  const txsWithNames = batch.txs.map((tx) => {
    const spotWallet = spotWallets.find((spotWallet) => spotWallet.address === tx.wallet_address)
    return { ...tx, name: spotWallet?.wallet_name }
  })

  const isBuy = batch.txs[0]?.type === OrderType.BUY

  const inToken = isBuy ? batch.txs[0]?.inToken : batch.txs[0]?.outToken
  const outToken = isBuy ? batch.txs[0]?.outToken : batch.txs[0]?.inToken

  return (
    <ToasterWrapper className="gap-2!">
      <div className="flex items-center gap-2">
        {pending > 0 ? (
          <Loader size={16} />
        ) : success > 0 ? (
          <CheckCircle size={16} className="stroke-primary-green" />
        ) : (
          <XCircle size={16} className="stroke-primary-red" />
        )}
        <p>
          You{" "}
          <span
            className={cn({
              "text-positive": isBuy,
              "text-destructive": !isBuy,
            })}
          >
            {isBuy ? "bought" : "sold"}
          </span>
        </p>
      </div>

      <div className="flex items-center gap-1.5">
        <Image
          src={inToken?.image ?? undefined}
          alt={inToken?.symbol ?? ""}
          width={12}
          height={12}
        />
        <p>{formatAmount(batch.solAmount, { precision: 1 })}</p>
        <span className="text-foreground-tertiary">of</span>
        <Image
          src={outToken?.image ?? undefined}
          alt={outToken?.symbol + "tx-toaster-img"}
          width={16}
          height={16}
          className="size-4 rounded-full"
        />
        <p>{outToken?.symbol}</p>
      </div>

      <Separator />

      <div className="flex flex-col gap-1">
        {txsWithNames.map((tx) => (
          <TxRow tx={tx} key={tx.hash} />
        ))}
      </div>

      <ToasterCloseButton toastId={batch.id} />
    </ToasterWrapper>
  )
}

export function WalletTradeToast({
  emoji,
  displayName,
  solAmount,
  symbol,
  tokenAddress,
  tokenImage,
  type,
  toastId,
}: WalletTradeToastProps) {
  const router = useRouter()

  return (
    <ToasterWrapper onClick={() => router.push(`/trade/spot?token=${tokenAddress}`)}>
      <div className="flex items-center gap-1.5">
        <span>{emoji}</span>
        <p className="truncate">{displayName}</p>
        <p
          className={cn({
            "text-positive": type === OrderType.BUY,
            "text-destructive": type === OrderType.SELL,
          })}
        >
          {type === OrderType.BUY ? "bought" : "sold"}
        </p>
      </div>

      <div className="flex items-center gap-1.5">
        <Image src="/Solana.svg" alt="SOL" width={12} height={12} />
        {formatSolAmount(solAmount)} <span className="text-foreground-tertiary">of</span>
        <span className="flex items-center gap-1">
          <Image
            src={tokenImage ?? undefined}
            alt={symbol}
            width={16}
            height={16}
            className="size-4 rounded-full"
          />
          {symbol}
        </span>
      </div>

      <ToasterCloseButton toastId={toastId} />
    </ToasterWrapper>
  )
}

export default WalletTradeToast
