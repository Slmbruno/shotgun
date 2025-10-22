import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import * as hl from "@nktkas/hyperliquid"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"

import { AgeCell, AgeHeader } from "~/components/AgeCell"
import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import {
  Table,
  TableBody,
  TableBodyContent,
  TableBodyRow,
  TableBodyWrapper,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableHeaderRow,
} from "~/components/ui/Table"

import { cn } from "@shotgun/utils"

import { env } from "~/env"
import { getAssetLogoHyperliquid } from "../utils"

type UserFundings = hl.WsUserFundings["fundings"]

const STATIC_ARRAY: UserFundings = []

const columnHelper = createColumnHelper<UserFundings[number]>()

const getClassName = () => {
  return cn("flex-1")
}

export default function FundingHistoryTable({ data }: { data?: UserFundings }) {
  const router = useRouter()

  const columns = useMemo(() => {
    return [
      columnHelper.accessor("time", {
        header: () => <AgeHeader tableId="funding-history-table" />,
        enableSorting: true,
        cell: ({ row }) => (
          <AgeCell timestamp={row.original.time / 1000} tableId="funding-history-table" />
        ),
      }),
      columnHelper.accessor("coin", {
        header: "Asset",
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-x-2">
              <Image src={getAssetLogoHyperliquid(row.original.coin)} className="h-5 w-5" />
              <div className="font-medium group-hover:underline">{row.original.coin}</div>
            </div>
          )
        },
      }),
      columnHelper.display({
        header: "Type",
        cell: ({ row }) => {
          return (
            <Badge
              className="inline-flex font-semibold uppercase"
              variant={Number(row.original.szi) > 0 ? "positive" : "destructive"}
            >
              {Number(row.original.szi) > 0 ? "Long" : "Short"}
            </Badge>
          )
        },
      }),
      columnHelper.accessor("szi", {
        header: "Size",
        cell: ({ row }) => {
          return (
            <div>
              {row.original.szi} {row.original.coin}
            </div>
          )
        },
      }),
      columnHelper.accessor("usdc", {
        header: "Payment",
        cell: ({ row }) => {
          return <Cell value={row.original.usdc} precision={2} signed />
        },
      }),
      columnHelper.accessor("nSamples", {
        header: "Rate",
        cell: ({ row }) => {
          return <div>{(Number(row.original.fundingRate) * 100).toPrecision(2)}%</div>
        },
      }),
    ]
  }, [])

  const table = useReactTable({
    data: data ?? STATIC_ARRAY,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      sorting: [{ id: "time", desc: true }],
    },
    debugTable: env.NODE_ENV === "development",
  })

  const onMouseUp = (event: React.MouseEvent, coin: string) => {
    if (event.button === 1) {
      window.open(`/trade/perps?asset=${coin}`, "_blank")
    }
  }

  const handleClick = (event: React.MouseEvent, coin: string) => {
    if (event.ctrlKey || event.metaKey) {
      window.open(`/trade/perps?asset=${coin}`, "_blank")
    } else {
      router.push(`/trade/perps?asset=${coin}`)
    }
  }

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableHeaderRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                header={header}
                className={getClassName()}
                onSortClick={() => header.column.getToggleSortingHandler()}
              />
            ))}
          </TableHeaderRow>
        ))}
      </TableHeader>
      <TableBodyWrapper>
        <TableBody>
          <TableBodyContent>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableBodyRow
                  key={row.id}
                  className="group even:bg-border-subtle/20 cursor-pointer border-none!"
                  onClick={(e) => handleClick(e, row.original.coin)}
                  onMouseUp={(e) => onMouseUp(e, row.original.coin)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={getClassName()}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableBodyRow>
              ))
            ) : (
              <TableFallback />
            )}
          </TableBodyContent>
        </TableBody>
      </TableBodyWrapper>
    </Table>
  )
}
