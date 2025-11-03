import React from "react"
import {
  ArrowUpRight,
  ChefHat,
  Clock,
  Crosshair,
  Ghost,
  UserRoundCheck,
  Wallet,
} from "lucide-react"

import { useCurrencyFormatter, useSolPrice } from "@shotgun/hooks"

import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TrenchData } from "@shotgun/types/trenches"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount, formatPercentage } from "@shotgun/utils/format"

import { solanaApiBaseUrl } from "~/constants"

export const TokenBadges = ({ data, className }: { data: TrenchData; className?: string }) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { data: solPrice } = useSolPrice(solanaApiBaseUrl)

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={cn("flex w-full items-center gap-1.5 py-0.5 lg:py-0", className)}
    >
      <Tooltip>
        <TooltipTrigger>
          <Badge
            variant="outline"
            size="sm"
            className={cn(
              "h-5",
              data.top_10_percent > 15 ? "text-primary-red" : "text-primary-green"
            )}
          >
            <UserRoundCheck className="size-3" />
            {formatPercentage(data.top_10_percent, { decimals: 0 })}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p>Top 10 Holders</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger>
          <Badge
            variant="outline"
            className={cn("h-5", data.dev_percent > 25 ? "text-primary-red" : "text-primary-green")}
          >
            <ChefHat className="size-3" />
            <div className="flex items-center gap-2">
              {formatPercentage(data.dev_percent, { decimals: 0 })}
              {data.dev_funding && (
                <span className="text-foreground-secondary text-xs">
                  {getTimeDifference(data.dev_funding.ft)}
                </span>
              )}
            </div>
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="p-2!">
          {data.dev_funding ? (
            <div className="flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                {data.dev_funding.fa && (
                  <div className="flex items-center gap-1">
                    <p className="text-foreground-secondary">
                      {formatAddress(data.dev_funding.fa)}
                    </p>
                    <CopyButton text={data.dev_funding.fa} size={12} />
                  </div>
                )}

                <a
                  onClick={(e) => e.stopPropagation()}
                  href={`https://solscan.io/tx/${data.dev_funding.tx}`}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <ArrowUpRight className="stroke-foreground-secondary size-3" />
                </a>
              </div>

              <div className="flex h-full items-center gap-2">
                <div className="flex h-full flex-col items-center justify-center gap-0.5 rounded border px-3 py-1.5">
                  <div className="flex items-center gap-1.5">
                    <Wallet className="stroke-foreground-tertiary size-3" />
                    <Image src="/Solana.svg" alt="SOL" width={10} height={10} />
                    <span>{formatAmount(data.dev_funding.a)}</span>
                  </div>
                  <p className="text-foreground-secondary">
                    {formatCurrency(data.dev_funding.a * (solPrice?.price ?? 0))}
                  </p>
                </div>

                <div className="flex h-full flex-col items-center justify-center gap-0.5 rounded border px-3 py-1.5">
                  <div className="flex items-center gap-1.5">
                    <Clock className="stroke-foreground-tertiary size-3" />
                    {getTimeDifference(data.dev_funding.ft)}
                  </div>
                  <p className="text-foreground-secondary">Funded</p>
                </div>
              </div>
            </div>
          ) : (
            <p>Dev Holding</p>
          )}
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger>
          <Badge
            variant="outline"
            className={cn(
              "h-5",
              data.snipers_percent > 5 ? "text-primary-red" : "text-primary-green"
            )}
          >
            <Crosshair className="size-3" />
            {formatPercentage(data.snipers_percent, { decimals: 0 })}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p>Snipers</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger>
          <Badge
            variant="outline"
            className={cn(
              "h-5",
              data.insiders_percent > 5 ? "text-primary-red" : "text-primary-green"
            )}
          >
            <Ghost className="size-3" />
            {formatPercentage(data.insiders_percent, { decimals: 0 })}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p>Insiders</p>
        </TooltipContent>
      </Tooltip>
    </div>
  )
}
