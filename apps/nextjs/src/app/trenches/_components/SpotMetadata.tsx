import React from "react"
import { Crown, User2 } from "lucide-react"

import { TimeAgo } from "~/app/trade/spot/_components/AllTradesTable/columns"
import { TokenBadges } from "~/app/trenches/_components/TokenBadges"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import TokenSocials from "./TokenSocials"

type Props = {
  data: TrenchData
  pageKey: TPageKey
}

const SpotMetadata = ({ data }: Props) => {
  return (
    <div className="space-y-1 truncate">
      <div className="flex items-center gap-1 truncate">
        <p className="truncate text-base">
          {data.symbol ?? formatAddress(data.token_address)}{" "}
          <span className="text-foreground-tertiary truncate">{data.name}</span>
        </p>
        <CopyButton text={data.token_address} size={12} />
      </div>

      <div className="flex flex-col gap-1 2xl:flex-row 2xl:items-center 2xl:gap-2">
        <div className="flex items-center gap-3">
          <TimeAgo
            className="text-primary"
            timestamp={
              data.curve_status === CurveStatus.GRADUATED ? data.migrated_time : data.created_time
            }
          />

          <TokenSocials
            key={data.token_address}
            data={{
              address: data.token_address,
              symbol: data.symbol,
              twitter: data.twitter,
              telegram: data.telegram,
              website: data.website,
              discord: "",
            }}
          />
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-medium">
          <Tooltip>
            <TooltipTrigger>
              <p className="flex items-center gap-1">
                <User2 className="stroke-foreground-tertiary size-3" />
                <span> {formatAmount(data.holders, { decimals: 0 })}</span>
              </p>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Holders</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger>
              <p className="flex items-center gap-1">
                <Crown className="stroke-alert size-3" />
                <span> {data.dev_migrations}</span>
              </p>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Dev Migrations</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      <TokenBadges data={data} className="hidden 2xl:flex" />
    </div>
  )
}

export default SpotMetadata
