import { CircleCheckBig, Wallet, XCircle, XIcon } from "lucide-react"
import { toast } from "sonner"

import Loader from "~/components/Loader"
import { Button } from "~/components/ui"

import { formatAddress, formatAmount } from "@shotgun/utils/format"

type TxToasterSuccessData = {
  status: "success"
  type: "buy" | "sell"
  hash: string
  inAmount?: number | null
  outAmount?: number | null
  inTokenSymbol?: string
  outTokenSymbol?: string
}

type TxToasterFailedData = {
  status: "failed"
  error: string
  hash: string
  message: string
}

export type TxToasterData = TxToasterSuccessData | TxToasterFailedData | null

export function txToaster(
  res: Promise<TxToasterData>,
  toastId: string,
  index: number,
  total: number
) {
  return toast.promise(res, {
    id: toastId,
    loading: (
      <div className="flex h-20 w-full flex-col justify-between">
        <p className="text-base font-semibold">
          Transaction Submitted ({index + 1} of {total})
        </p>
        <div className="flex items-center gap-2">
          <Loader size={16} />
          <p className="text-foreground-tertiary">Processing Transaction</p>
        </div>
      </div>
    ),
    success: (data) => {
      if (!data || data.status !== "success") {
        return null
      }

      return (
        <div className="flex h-20 w-full flex-col justify-between">
          <div className="flex justify-between">
            <div className="space-y-2">
              <p className="text-base font-semibold">
                Transaction Successful ({index + 1} of {total})
              </p>
            </div>
            <Button
              variant="ghost"
              className={"group -my-1.5 -me-2 size-8 shrink-0 p-0 hover:bg-transparent"}
              onClick={() => toast.dismiss()}
              aria-label="Close banner"
            >
              <XIcon
                size={16}
                className="opacity-60 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </Button>
          </div>

          {data.type === "buy" ? (
            <p>
              Bought {formatAmount(data.outAmount, { abbreviate: true, precision: 3 })}{" "}
              {data.outTokenSymbol} for{" "}
              {formatAmount(data.inAmount, { abbreviate: true, precision: 3 })} {data.inTokenSymbol}
            </p>
          ) : (
            <p>
              Sold {formatAmount(data.inAmount, { abbreviate: true, precision: 3 })}{" "}
              {data.inTokenSymbol} for{" "}
              {formatAmount(data.outAmount, { abbreviate: true, precision: 3 })}{" "}
              {data.outTokenSymbol}
            </p>
          )}
          <div className="flex items-center gap-2">
            <CircleCheckBig className="stroke-positive shrink-0" size={16} aria-hidden="true" />
            <a
              target="_blank"
              rel="noreferrer noopener"
              href={`https://solscan.io/tx/${data.hash}`}
              className="text-foreground-tertiary! hover:text-foreground! underline!"
            >
              View Transaction
            </a>
          </div>
        </div>
      )
    },
    error: (error: Error) => {
      const data = JSON.parse(error.message) as TxToasterFailedData

      return (
        <div className="flex h-20 w-full flex-col justify-between">
          <div className="flex justify-between">
            <div className="space-y-2">
              <p className="text-base font-semibold">Transaction Failed</p>
            </div>
            <Button
              variant="ghost"
              className={"group -my-1.5 -me-2 size-8 shrink-0 p-0 hover:bg-transparent"}
              onClick={() => toast.dismiss()}
              aria-label="Close banner"
            >
              <XIcon
                size={16}
                className="opacity-60 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </Button>
          </div>
          <p>{data.error}</p>
          <p>{data.message}</p>
          <div className="flex items-center gap-2">
            <XCircle className="stroke-destructive shrink-0" size={16} aria-hidden="true" />
            <a
              target="_blank"
              rel="noreferrer noopener"
              href={`https://solscan.io/tx/${data.hash}`}
              className="text-foreground-tertiary! hover:text-foreground! underline!"
            >
              View Transaction
            </a>
          </div>
        </div>
      )
    },
  })
}

export function txSubmittedToaster(hash: string) {
  return toast.custom((t) => (
    <div className="bg-muted text-foreground relative w-full space-y-2 rounded-md border p-4 shadow-lg sm:w-[var(--width)]">
      <div className="flex justify-between">
        <div className="space-y-2">
          <p className="text-base font-semibold">Transaction Submitted</p>
        </div>
        <Button
          variant="ghost"
          className={"group -my-1.5 -me-2 size-8 shrink-0 p-0 hover:bg-transparent"}
          onClick={() => toast.dismiss(t)}
          aria-label="Close banner"
        >
          <XIcon
            size={16}
            className="opacity-60 transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />
        </Button>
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
    </div>
  ))
}

export function txFailedToaster(hash?: string, message?: string) {
  return toast.custom((t) => (
    <div className="bg-muted text-foreground relative w-full space-y-2 rounded-md border p-4 shadow-lg sm:w-[var(--width)]">
      <div className="flex justify-between">
        <div className="space-y-2">
          <p className="text-base font-semibold">Transaction Failed</p>
        </div>
        <Button
          variant="ghost"
          className={"group -my-1.5 -me-2 size-8 shrink-0 p-0 hover:bg-transparent"}
          onClick={() => toast.dismiss(t)}
          aria-label="Close banner"
        >
          <XIcon
            size={16}
            className="opacity-60 transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <XCircle className="stroke-destructive shrink-0" size={16} aria-hidden="true" />
        <p>{message}</p>
      </div>

      <div className="flex items-center gap-2">
        {hash && (
          <a
            target="_blank"
            rel="noreferrer noopener"
            href={`https://solscan.io/tx/${hash}`}
            className="text-foreground-tertiary! hover:text-foreground! underline!"
          >
            View Transaction
          </a>
        )}
      </div>
    </div>
  ))
}

export function txSendFailedToaster(invalidWallets: { address: string; error: string }[]) {
  return toast.custom((t) => (
    <div className="bg-muted text-foreground relative w-full space-y-2 rounded-md border p-4 shadow-lg sm:w-[var(--width)]">
      <div className="flex justify-between">
        <div className="flex items-center gap-2">
          <XCircle className="stroke-destructive shrink-0" size={16} aria-hidden="true" />

          <p className="text-base font-semibold">
            Transaction{invalidWallets.length > 1 ? "s" : ""} Failed to Send
          </p>
        </div>

        <Button
          variant="ghost"
          className={"group -my-1.5 -me-2 size-8 shrink-0 p-0 hover:bg-transparent"}
          onClick={() => toast.dismiss(t)}
          aria-label="Close banner"
        >
          <XIcon
            size={16}
            className="opacity-60 transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        {invalidWallets.map((wallet) => (
          <div key={wallet.address} className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <Wallet size={12} className="shrink-0" />
              <p className="shrink-0">{formatAddress(wallet.address)}</p>
              <p className="text-foreground-tertiary">{wallet.error}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  ))
}
