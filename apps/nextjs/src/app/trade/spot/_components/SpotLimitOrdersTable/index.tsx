import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { Skeleton } from "~/components/ui"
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

import { TokenMetadata } from "@shotgun/types/execution"
import { useAccountStore } from "@shotgun/zustand"

import { columns } from "./columns"
import { LimitOrderRowData } from "./types"
import {
  fetchAndSetMissingTokenMetadata,
  limitOrdersToTableData,
  useUserPendingLimitOrders,
} from "./utils"

type Align = "start" | "end" | "center"
type ColumnMeta = { flex?: number; align?: Align }
type ColumnWithMeta = { columnDef: { meta?: ColumnMeta } }

const SpotLimitOrdersTable = () => {
  const router = useRouter()
  const authToken = useAccountStore((s) => s.authToken)

  const [tokenMetadataMap, setTokenMetadataMap] = useState<Record<string, TokenMetadata>>({})

  const { data, isLoading, isFetching } = useUserPendingLimitOrders()

  const tableData = useMemo(() => {
    if (!data) return Array(10).fill({}) as LimitOrderRowData[]

    return limitOrdersToTableData(data, tokenMetadataMap)
  }, [data, tokenMetadataMap])

  // Ref to avoid infinite loop when fetching token metadata
  const tokenMetadataMapRef = useRef<Record<string, TokenMetadata>>({})

  // Effect to fetch missing token metadata whenever a new order includes a new token
  useEffect(() => {
    if (!data) return

    void fetchAndSetMissingTokenMetadata(authToken, data, tokenMetadataMapRef, setTokenMetadataMap)
  }, [data, authToken])

  const handleMouseUp = (event: React.MouseEvent, row: LimitOrderRowData) => {
    if (event.button !== 1) return
    const target = event.target as HTMLElement
    const cell = target.closest("td")
    if (!cell) return
    const columnId = cell.getAttribute("data-column-id")
    if (columnId !== "asset") return
    if (!row.asset) return
    window.open(`/trade/spot?token=${row.asset.address}`, "_blank")
  }

  const handleRowClick = (event: React.MouseEvent, row: LimitOrderRowData) => {
    if (isLoading || isFetching || !row.asset) return

    const url = `/trade/spot?token=${row.asset.address}`

    if (event.ctrlKey || event.metaKey) {
      window.open(url, "_blank")
    } else {
      router.push(url)
    }
  }

  const getFlex = (col: ColumnWithMeta) => col.columnDef.meta?.flex ?? 1
  const isEnd = (col: ColumnWithMeta) => (col.columnDef.meta?.align ?? "center") === "center"

  // skeleton: preserve id/meta
  const columnsData = useMemo(
    () =>
      isLoading || isFetching
        ? columns.map((col) => ({
            ...col,
            cell: () => <Skeleton className="h-5 w-full" />,
          }))
        : columns,
    [isLoading, isFetching]
  )

  const table = useReactTable({
    data: tableData,
    columns: columnsData,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  })

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((hg) => (
          <TableHeaderRow key={hg.id}>
            {hg.headers.map((header) => (
              <TableHead
                key={header.id}
                header={header}
                onSortClick={() => header.column.toggleSorting()}
                className={isEnd(header.column) ? "justify-end" : undefined}
                style={{ flex: getFlex(header.column) }}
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
                  onClick={(e) => handleRowClick(e, row.original)}
                  onMouseUp={(e) => handleMouseUp(e, row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      data-column-id={cell.column.id}
                      className={isEnd(cell.column) ? "justify-end" : undefined}
                      style={{ flex: getFlex(cell.column) }}
                    >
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

export default SpotLimitOrdersTable
