import React, { useMemo } from "react"
import { useParams } from "next/navigation"
import { Edit, OctagonX, Share2 } from "lucide-react"

import { useTierStatsQuery } from "@shotgun/hooks/perps"
import usePerpTraderParams from "~/app/(traders)/perps/[address]/_hooks/usePerpTraderParams"
import { useCurrencyFormatter } from "~/hooks"

import DepositDialog from "~/app/(account)/_components/DepositDialog"
import WalletSettingsSheet from "~/app/(account)/manage-wallets/_components/WalletSettingsSheet"
import CopyTradeSheet from "~/app/(traders)/perps/[address]/_components/CopyTradeSheet"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import { Button, Image, Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Tier, tierLabelMap } from "@shotgun/types"
import { cn, getEllapsedTime, getTraderTag } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { envEnabledProtocols } from "~/constants/protocols"
import { env } from "~/env"
import { copyClipboard } from "~/utils"

const MyWalletHeader = () => {
  const [{ protocol, tier }, setParams] = usePerpTraderParams()

  const lastSeen = useAccountStore((s) => s.lastSeenTraders)
  const { address } = useParams<{ address: string }>()

  const aggregatedTierStatsQuery = useTierStatsQuery(apiBaseUrl, {
    address,
    protocol: null,
    tier: Tier.ALL_TIME,
  })

  const availableProtocols = envEnabledProtocols.filter((entry) =>
    aggregatedTierStatsQuery.data?.protocols.includes(entry)
  )

  const wallets = useAccountStore((s) => s.wallets)

  const myWallet = useMemo(() => wallets.find((w) => w.address === address), [address, wallets])

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="mb-4 flex items-center justify-between gap-20">
      <div>
        <div className="flex items-center gap-3 truncate">
          <Identicon string={address} size={24} />

          <div className="flex items-center gap-2 truncate">
            <p className="truncate text-base">
              {/* //TODO */}
              {myWallet?.name !== "" ? myWallet?.name : formatAddress(myWallet.address || "")}
            </p>
            <p className="text-xs text-[#777E8C]">({formatAddress(address)})</p>
          </div>

          {aggregatedTierStatsQuery.isLoading ? (
            <Skeleton className="flex size-4 rounded-full" />
          ) : (
            getTraderTag(aggregatedTierStatsQuery.data?.avg_volume ?? 0)
          )}

          <div className="mr-1 h-4 w-px bg-border-secondary" />

          {(env.NEXT_PUBLIC_DEV_ENV === "true" || myWallet) && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button>
                  <Edit size={16} className="stroke-white/30 group-hover:stroke-text" />
                </button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Edit</p>
              </TooltipContent>
            </Tooltip>
          )}

          <CopyButton text={address} size={16} />

          <Tooltip>
            <TooltipTrigger asChild>
              <button onClick={() => copyClipboard(window.location.href)}>
                <Share2 size={16} className="stroke-white/30 group-hover:stroke-text" />
              </button>
            </TooltipTrigger>

            <TooltipContent>
              <p>Share</p>
            </TooltipContent>
          </Tooltip>

          <WalletSettingsSheet />

          <FeatureEnabled featureFlag="DEV_ENV">
            <Tooltip>
              <TooltipTrigger asChild>
                <button>
                  <OctagonX size={16} className="stroke-white/30 group-hover:stroke-text" />
                </button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Blacklist</p>
              </TooltipContent>
            </Tooltip>
          </FeatureEnabled>

          <div className="relative flex items-center">
            {availableProtocols.map((entry, index) => (
              <button
                key={index}
                className="size-6 cursor-pointer disabled:pointer-events-none"
                name="size-6 cursor-pointer disabled:pointer-events-none"
                disabled={availableProtocols.length === 1}
                onClick={() => setParams({ protocol: protocol !== entry ? entry : null })}
              >
                <Image
                  key={index}
                  alt="icon"
                  width={28}
                  height={28}
                  src={PROTOCOLS[entry].image}
                  className={cn(
                    "size-6 shrink-0 rounded-full bg-black transition-all hover:scale-110",
                    protocol === entry ? "border-primary" : "border-border",
                    { "-ml-2": index > 0 }
                  )}
                />
              </button>
            ))}
          </div>

          <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
            <SelectTrigger size="sm" className="lg:w-24">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Tier).map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {tierLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {myWallet && (
        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <p className="text-4xl font-bold">{formatCurrency(123.23)}</p>
              <div className="text-base">
                <p>Remaining in wallet</p>
                <p>USDC deposited on Arbitrum</p>
              </div>
            </div>

            <div className="flex w-full gap-4">
              <DepositDialog />
              <Button className="w-full" variant="outline">
                Withdraw
              </Button>
            </div>
          </div>
        </FeatureEnabled>
      )}

      <div className="flex items-center gap-4">
        {lastSeen[address] && env.NEXT_PUBLIC_DEV_ENV === "true" && (
          <p className="text-nowrap text-text-muted">
            Last seen {getEllapsedTime(lastSeen[address])}
          </p>
        )}

        <FeatureEnabled featureFlag="QA_TESTING">
          <CopyTradeSheet>
            <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
              {myWallet ? "Create Copy Trade" : "COPY TRADER"}
            </button>
          </CopyTradeSheet>
        </FeatureEnabled>
      </div>
    </div>
  )
}

export default MyWalletHeader
