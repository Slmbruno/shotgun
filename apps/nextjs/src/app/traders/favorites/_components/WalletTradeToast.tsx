import React from "react"
import Image from "next/image"
import { XIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "~/components/ui"

import { formatSolAmount } from "@shotgun/utils/format"

type WalletTradeToastProps = {
  displayName: string
  direction: string
  solAmount: number
  symbol: string
  tokenImage?: string | null
  type: "buy" | "sell"
  toastId: string | number
}

function isValidImageUrl(url: string) {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

function WalletTradeToast({
  displayName,
  direction,
  solAmount,
  symbol,
  tokenImage,
  type,
  toastId,
}: WalletTradeToastProps) {
  return (
    <div className="bg-muted text-foreground relative w-sm space-y-2 rounded-md border p-4 shadow-lg">
      <div className="flex items-center justify-between text-sm">
        <div className="flex flex-wrap items-center gap-2">
          ⭐️&nbsp;
          {displayName}
          <span className={type === "buy" ? "text-positive" : "text-destructive"}>{direction}</span>
          <Image src="/Solana.svg" alt="SOL" width={12} height={12} />
          {formatSolAmount(solAmount)} SOL of
          <span className="flex items-center gap-1">
            {tokenImage && isValidImageUrl(tokenImage) ? (
              <Image src={tokenImage} alt={symbol} width={24} height={24} unoptimized />
            ) : null}
            {symbol}
          </span>
        </div>
        <Button
          variant="ghost"
          className="group -my-1.5 -me-2 size-8 shrink-0 p-0 hover:bg-transparent"
          onClick={() => toast.dismiss(toastId)}
          aria-label="Close banner"
        >
          <XIcon
            size={16}
            className="opacity-60 transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />
        </Button>
      </div>
    </div>
  )
}

export default WalletTradeToast
