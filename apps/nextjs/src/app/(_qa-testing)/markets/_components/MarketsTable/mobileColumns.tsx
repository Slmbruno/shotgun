"use client"

import { createColumnHelper } from "@tanstack/react-table"

import SentimentCell from "~/components/tableCells/SentimentCell"
import { Image, ImagesStack } from "~/components/ui"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { MarketGlobalStats } from "@shotgun/types"
import { formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<MarketGlobalStats>()

export const mobileColumns = [
  columnHelper.display({
    header: "Token",
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        {row.original.aggregate_by === "TOKEN" ? (
          <>
            <Image
              alt=""
              src={row.original.token.image ?? ""}
              className="border-border-secondary size-4 shrink-0 rounded-full border"
            />
            <p>{row.original.token.denom}</p>
          </>
        ) : (
          <>
            <Image
              alt=""
              src={PERPS_PROTOCOLS[row.original.protocol].image}
              className="size-4 rounded-full"
            />
            <p>{PERPS_PROTOCOLS[row.original.protocol].name}</p>
          </>
        )}
      </div>
    ),
  }),
  columnHelper.display({
    header: "Markets",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        {row.original.aggregate_by === "TOKEN" ? (
          <ImagesStack
            className="mt-1"
            images={row.original.protocols.map((entry) => PERPS_PROTOCOLS[entry].image)}
          />
        ) : (
          <ImagesStack
            className="mt-1"
            images={row.original.tokens.map((token) => token.image ?? "")}
          />
        )}
      </div>
    ),
  }),
  columnHelper.display({
    header: "Size",
    cell: ({ row }) => (
      <p>
        {formatAmount(row.original.long_total_volume + row.original.short_total_volume, {
          abbreviate: true,
        })}
      </p>
    ),
  }),
  columnHelper.display({
    header: "Sentiment",
    cell: ({ row }) => <SentimentCell data={row.original} />,
  }),
]
