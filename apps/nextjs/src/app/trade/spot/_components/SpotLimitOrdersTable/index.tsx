import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { useLimitOrdersQuery } from "@shotgun/hooks/execution"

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

import { LimitOrder, TokenMetadata } from "@shotgun/types/execution"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl, solanaApiBaseUrl } from "~/constants"
import { columns } from "./columns"

type Align = "start" | "end" | "center"
type ColumnMeta = { flex?: number; align?: Align }
type ColumnWithMeta = { columnDef: { meta?: ColumnMeta } }
type TokenMetadataResponse = {
  tokens: Record<
    string,
    { name: string; denom: string; image: string; decimals: number; token_address: string }
  >
}

export type LimitOrderRowData = LimitOrder & {
  asset: TokenMetadata | undefined
  price: string
}

const SpotLimitOrdersTable = () => {
  const [tokenMetadataMap, setTokenMetadataMap] = useState<Record<string, TokenMetadata>>({})

  const router = useRouter()
  const authToken = useAccountStore((s) => s.authToken)

  const { data, isLoading, isFetching } = useLimitOrdersQuery(executionApiBaseUrl)

  const tableData = useMemo(() => {
    if (!data) return Array(10).fill({}) as LimitOrderRowData[]

    return data.map((order) => ({
      ...order,
      asset: tokenMetadataMap[order.token_address],
      price: order.triggers[0]?.value ?? "",
    }))
  }, [data, tokenMetadataMap])

  // Ref to avoid infinite loop when fetching token metadata
  const tokenMetadataMapRef = useRef<Record<string, TokenMetadata>>({})

  // Effect to fetch missing token metadata whenever a new order includes a new token
  useEffect(() => {
    if (!data) return

    async function fetchAndSetMissingTokenMetadata(
      authToken: string | null,
      data: LimitOrder[],
      tokenMetadataRef: React.RefObject<Record<string, TokenMetadata>>,
      setTokenMetadataMap: React.Dispatch<React.SetStateAction<Record<string, TokenMetadata>>>
    ) {
      if (!authToken || !data.length) return

      const tokenAddresses = new Set(data.map((order) => order.token_address))

      const missing = [...tokenAddresses].filter((a) => !tokenMetadataRef.current[a])
      if (missing.length === 0) return

      const url = new URL(`${solanaApiBaseUrl}/tokens/multiple`)
      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tokens: missing }),
      })
      const result = await handleApiResponse<TokenMetadataResponse>(res)

      const fetched = Object.entries(result.tokens).map(([address, token]) => ({
        address,
        decimals: token.decimals,
        chain: "solana",
        name: token.name,
        denom: token.denom,
        image: token.image,
      }))

      if (!fetched.length) return

      const missingRecord = Object.fromEntries(fetched.map((t) => [t.address, t])) as Record<
        string,
        TokenMetadata
      >

      setTokenMetadataMap((prev) => {
        const trulyMissingNow = Object.keys(missingRecord).filter((a) => !(a in prev))
        if (trulyMissingNow.length === 0) return prev
        const merged = { ...prev, ...missingRecord }
        tokenMetadataRef.current = merged
        return merged
      })
    }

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
