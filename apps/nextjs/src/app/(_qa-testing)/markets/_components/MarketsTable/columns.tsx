"use client"

import { createColumnHelper } from "@tanstack/react-table"

import CurrencyCell from "~/components/tableCells/CurrencyCell"
import SentimentCell from "~/components/tableCells/SentimentCell"
import { Image, ImagesStack } from "~/components/ui"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { MarketGlobalStats } from "@shotgun/types"
import { formatPercentage } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<MarketGlobalStats>()

export const columns = [
  columnHelper.display({
    header: "Protocol",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        {row.original.aggregate_by === "TOKEN" ? (
          <>
            <Image
              alt=""
              src={row.original.token.image ?? ""}
              className="border-border-secondary size-6 shrink-0 rounded-full border"
            />
            <div>
              <p>{row.original.token.denom}</p>
              <ImagesStack
                className="mt-1"
                images={row.original.protocols.map((entry) => PERPS_PROTOCOLS[entry].image)}
              />
            </div>
          </>
        ) : (
          <>
            <Image
              alt=""
              src={PERPS_PROTOCOLS[row.original.protocol].image}
              className="size-6 rounded-full"
            />
            <div>
              <p>{PERPS_PROTOCOLS[row.original.protocol].name}</p>
              <ImagesStack
                className="mt-1"
                images={row.original.tokens.map((token) => token.image ?? "")}
              />
            </div>
          </>
        )}
      </div>
    ),
  }),
  columnHelper.display({
    header: "Open Interest",
    cell: ({ row }) => (
      <CurrencyCell
        vol={row.original.long_total_volume + row.original.short_total_volume}
        orders={row.original.long_total_count + row.original.short_total_count}
      />
    ),
  }),
  columnHelper.display({
    header: "Long Volume",
    cell: ({ row }) => (
      <CurrencyCell vol={row.original.long_total_volume} orders={row.original.long_total_count} />
    ),
  }),
  columnHelper.display({
    header: "Short Volume",
    cell: ({ row }) => (
      <CurrencyCell vol={row.original.short_total_volume} orders={row.original.short_total_count} />
    ),
  }),
  columnHelper.display({
    header: "Avg. Funding Rate",
    cell: ({ row }) => {
      return row.original.aggregate_by === "TOKEN" && row.original.avg_funding_rate ? (
        <p>{formatPercentage(row.original.avg_funding_rate, { decimals: 4 })}</p>
      ) : (
        <>--/--</>
      )
    },
  }),
  columnHelper.display({
    header: "Sentiment",
    cell: ({ row }) => <SentimentCell data={row.original} />,
  }),
]
