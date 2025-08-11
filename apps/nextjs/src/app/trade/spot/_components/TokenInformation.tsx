import { useState } from "react"
import {
  ChefHat,
  ChevronDown,
  Crosshair,
  File,
  Flame,
  Ghost,
  Origami,
  Store,
  UserRoundCheck,
  UsersRound,
} from "lucide-react"

import { Card } from "~/components/Card"
import { Button, Separator, Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

import useSpotTradingStore from "../useSpotTradingStore"

const TokenInformation = ({ tokenAddress }: { tokenAddress: string }) => {
  const [showTokenInfo, setShowTokenInfo] = useState(true)

  const holders = useSpotTradingStore((s) => s.holders)
  const devInfo = useSpotTradingStore((s) => s.devInfo)
  const realTimeTokenInfo = useSpotTradingStore((s) => s.realTimeTokenInfo)
  const isHoldersLoading = useSpotTradingStore((s) => s.isHoldersLoading)
  const isDevInfoLoading = useSpotTradingStore((s) => s.isDevInfoLoading)

  return (
    <Card className="!p-0">
      <div className="flex items-center justify-between px-3 py-2">
        <p className="">Token Information</p>
        <Button variant="ghost" size="icon" onClick={() => setShowTokenInfo(!showTokenInfo)}>
          <ChevronDown
            className={cn(
              "stroke-foreground-tertiary hover:stroke-foreground size-6 transition-transform",
              { "rotate-180": showTokenInfo }
            )}
          />
        </Button>
      </div>

      {showTokenInfo && (
        <>
          <div className="grid grid-cols-3 gap-4 px-3 py-4">
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "flex items-center gap-1",
                  holders?.top_10_percent && holders.top_10_percent > 15
                    ? "text-primary-red"
                    : "text-primary-green"
                )}
              >
                <UserRoundCheck className="size-3" />
                {isHoldersLoading ? (
                  <Skeleton className="h-5 w-12" />
                ) : (
                  <p className="font-medium">{formatPercentage(holders?.top_10_percent)}</p>
                )}
              </div>
              <p className="text-foreground-tertiary text-xs">Top 10 H.</p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "flex items-center gap-1",
                  holders?.dev_percent && holders.dev_percent > 25
                    ? "text-primary-red"
                    : "text-primary-green"
                )}
              >
                <ChefHat className="size-3" />
                {isHoldersLoading ? (
                  <Skeleton className="h-5 w-12" />
                ) : (
                  <p className="font-medium">{formatPercentage(holders?.dev_percent)}</p>
                )}
              </div>
              <p className="text-foreground-tertiary text-xs">Dev H.</p>
            </div>

            <div
              className={cn(
                "flex flex-col items-center gap-1",
                holders?.insiders_percent && holders.insiders_percent > 5
                  ? "text-primary-red"
                  : "text-primary-green"
              )}
            >
              <div className="flex items-center gap-1">
                <Ghost className="size-3" />
                {isHoldersLoading ? (
                  <Skeleton className="h-5 w-12" />
                ) : (
                  <p className="font-medium">{formatPercentage(holders?.insiders_percent)}</p>
                )}
              </div>
              <p className="text-foreground-tertiary text-xs">Insiders</p>
            </div>

            <div
              className={cn(
                "flex flex-col items-center gap-1",
                holders?.snipers_percent && holders.snipers_percent > 5
                  ? "text-primary-red"
                  : "text-primary-green"
              )}
            >
              <div className="flex items-center gap-1">
                <Crosshair className="size-3" />
                {isHoldersLoading ? (
                  <Skeleton className="h-5 w-12" />
                ) : (
                  <p className="font-medium">{formatPercentage(holders?.snipers_percent)}</p>
                )}
              </div>
              <p className="text-foreground-tertiary text-xs">Snipers</p>
            </div>

            <div
              className={cn(
                "flex flex-col items-center gap-1",
                devInfo?.migrated && devInfo.migrated > 0
                  ? "text-primary-green"
                  : "text-foreground-tertiary"
              )}
            >
              <div className="flex items-center gap-1">
                <Origami className="size-3" />
                {isDevInfoLoading ? (
                  <Skeleton className="h-5 w-12" />
                ) : (
                  <p className="font-medium">
                    {devInfo?.migrated}{" "}
                    <span className="text-foreground-tertiary">/ {devInfo?.total}</span>
                  </p>
                )}
              </div>
              <p className="text-foreground-tertiary text-xs">Migrated</p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "flex items-center gap-1",
                  realTimeTokenInfo?.pool.burnt && realTimeTokenInfo.pool.burnt > 50
                    ? "text-primary-green"
                    : "text-primary-red"
                )}
              >
                <Flame className="size-3" />
                <p className="font-medium">{formatPercentage(realTimeTokenInfo?.pool.burnt)}</p>
              </div>
              <p className="text-foreground-tertiary text-xs">LP Burned</p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <UsersRound className="size-3" />
                {isHoldersLoading ? (
                  <Skeleton className="h-5 w-12" />
                ) : (
                  <p className="font-medium">
                    {formatAmount(holders?.holders, { abbreviate: true, decimals: 0 })}
                  </p>
                )}
              </div>
              <p className="text-foreground-tertiary text-xs">Holders</p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "flex items-center gap-1",
                  realTimeTokenInfo?.dex_paid ? "text-primary-green" : "text-primary-red"
                )}
              >
                <Store className={cn("size-3")} />
                <p className="font-medium">{realTimeTokenInfo?.dex_paid ? "Paid" : "Unpaid"}</p>
              </div>
              <p className="text-foreground-tertiary text-xs">Dex Paid</p>
            </div>
          </div>

          <Separator />

          <div className="flex flex-col gap-2 px-3 py-4">
            <div className="space-y-2">
              <div className="bg-card text-foreground-tertiary flex items-center justify-between truncate rounded-md border px-2.5 py-1 whitespace-nowrap">
                <div className="text-foreground-secondary flex items-center gap-1">
                  <File className="size-3" />
                  <Tooltip>
                    <TooltipTrigger>
                      <p>
                        CA:{" "}
                        <span className="text-foreground-tertiary">
                          {tokenAddress.slice(0, 26)}...
                        </span>
                      </p>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Contract Address</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <CopyButton text={tokenAddress} />
              </div>

              <div className="bg-card text-foreground-tertiary flex items-center justify-between truncate rounded-md border px-2.5 py-1 whitespace-nowrap">
                <div className="text-foreground-secondary flex items-center gap-1">
                  <File className="size-3" />
                  <Tooltip>
                    <TooltipTrigger>
                      <p>
                        DA:{" "}
                        <span className="text-foreground-tertiary">
                          {realTimeTokenInfo?.metadata.dev_address?.slice(0, 26)}...
                        </span>
                      </p>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Developer Address</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <CopyButton text={realTimeTokenInfo?.metadata.dev_address ?? ""} />
              </div>

              <div className="bg-card text-foreground-tertiary flex items-center justify-between truncate rounded-md border px-2.5 py-1 whitespace-nowrap">
                <div className="text-foreground-secondary flex items-center gap-1">
                  <File className="size-3" />
                  <Tooltip>
                    <TooltipTrigger>
                      <p>
                        PA:{" "}
                        <span className="text-foreground-tertiary">
                          {realTimeTokenInfo?.pool.address.slice(0, 26)}...
                        </span>
                      </p>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Pool Address</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <CopyButton text={realTimeTokenInfo?.pool.address ?? ""} />
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  )
}

export default TokenInformation
