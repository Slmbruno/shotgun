import { CircleCheckBig, Info, XCircle, XIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "~/components/ui"

import { formatAddress } from "@shotgun/utils/format"

export function successToaster(hash: string) {
  return toast.custom((t) => (
    <div className="realtive bg-muted text-foreground border-border w-full space-y-2 rounded-md border p-4 shadow-lg sm:w-[var(--width)]">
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
          className="text-muted-foreground! hover:text-foreground! underline!"
        >
          View Transaction
        </a>
      </div>
    </div>
  ))
}

export function errorToaster() {
  return toast.custom((t) => (
    <div className="realtive bg-muted text-foreground border-border w-full space-y-2 rounded-md border p-4 shadow-lg sm:w-[var(--width)]">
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
      </div>
    </div>
  ))
}

export function swapWalletErrorToaster(
  // validWallets: { address: string; error: string }[],
  invalidWallets: { address: string; error: string }[]
) {
  return toast.custom((t) => (
    <div className="realtive bg-muted text-foreground border-border w-full space-y-2 rounded-md border p-4 shadow-lg sm:w-[var(--width)]">
      <div className="flex justify-between">
        <div className="space-y-2">
          <p className="text-base font-semibold">
            {invalidWallets.length}
            {/*  / {invalidWallets.length + validWallets.length} */} Transaction
            {invalidWallets.length > 1 ? "s" : ""} Aborted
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
            <Info className="stroke-alert shrink-0" size={16} aria-hidden="true" />
            <p>
              {formatAddress(wallet.address)}{" "}
              <span className="text-muted-foreground">{wallet.error}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  ))
}
