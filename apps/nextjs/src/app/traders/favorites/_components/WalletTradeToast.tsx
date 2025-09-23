import React from "react"
import { useRouter } from "next/navigation"
import { CircleCheck, XIcon } from "lucide-react"
import { toast } from "sonner"

import { Button, Image } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { formatSolAmount } from "@shotgun/utils/format"

type WalletTradeToastProps = {
  displayName: string
  solAmount: number
  symbol: string
  tokenAddress: string
  tokenImage?: string | null
  type: "buy" | "sell"
  toastId: string | number
  emoji?: string
}

function WalletTradeToast({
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
    <div
      className="bg-muted text-foreground hover:bg-accent relative w-sm cursor-pointer space-y-2 rounded-md border p-4 shadow-lg"
      onClick={() => router.push(`/trade/spot?token=${tokenAddress}`)}
    >
      <div className="flex items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <CircleCheck className="stroke-positive size-4" />
          <span>{emoji}</span>
          <p>{displayName}</p>
          <p
            className={cn({ "text-positive": type === "buy", "text-destructive": type === "sell" })}
          >
            {type === "buy" ? "bought" : "sold"}
          </p>
          <Image src="/Solana.svg" alt="SOL" width={10} height={10} />
          {formatSolAmount(solAmount)} of
          <span className="flex items-center gap-1">
            <Image
              src={tokenImage ?? undefined}
              alt={symbol}
              width={20}
              height={20}
              className="size-5 rounded-full"
            />
            {symbol}
          </span>
        </div>

        <Button
          variant="ghost"
          className="group -my-1.5 -me-2 size-8 shrink-0 p-0 hover:bg-transparent"
          onClick={(e) => {
            e.stopPropagation()
            toast.dismiss(toastId)
          }}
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
