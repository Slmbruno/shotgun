import React from "react"
import Image from "next/image"
import { Crown, Globe, Pill, Telescope, User2 } from "lucide-react"

import { TimeAgo } from "~/app/trade/spot/_components/AllTradesTable/columns"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { Badges } from "./TokenRow"

type Props = {
  data: TrenchData
  pageKey: TPageKey
}

const SpotMetadata = ({ data, pageKey }: Props) => {
  return (
    <div className="space-y-1 truncate">
      <div className="flex items-center gap-1 truncate">
        <p className="truncate text-base">
          {data.symbol ?? formatAddress(data.token_address)}{" "}
          <span className="text-muted-foreground truncate">{data.name}</span>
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

          <div className="flex items-center gap-2">
            {data.token_address.endsWith("pump") && (
              <a
                target="_blank"
                rel="noopener,noreferer"
                href={`https://pump.fun/coin/${data.token_address}`}
              >
                <Pill className="stroke-muted-foreground size-3" />
              </a>
            )}

            {data.twitter && (
              <a target="_blank" rel="noopener,noreferer" href={data.twitter}>
                <Image src="/X.svg" alt="X" width={10} height={10} />
              </a>
            )}
            {data.telegram && (
              <a target="_blank" rel="noopener,noreferer" href={data.telegram}>
                <Telescope className="stroke-muted-foreground size-3" />
              </a>
            )}
            {data.website && (
              <a target="_blank" rel="noopener,noreferer" href={data.website}>
                <Globe className="stroke-muted-foreground size-3" />
              </a>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-medium">
          <p className="flex items-center gap-1">
            <User2 className="stroke-muted-foreground size-3" />
            <span> {formatAmount(data.txns, { decimals: 0 })}</span>
          </p>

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

      <Badges data={data} className="hidden 2xl:flex" pageKey={pageKey} />
    </div>
  )
}

export default SpotMetadata
