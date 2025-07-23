import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { StarIcon } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useHyperliquidAssets, usePerpsFavoriteAssets } from "~/app/trade/perps/_hooks"

import { Badge } from "~/components/ui/Badge"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table-v2"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { getAssetLogoHyperliquid } from "~/app/trade/perps/utils"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"

type Props = {
  data: ReturnType<typeof useHyperliquidAssets>
  searchTerm: string
  onSelect?: (coin: string) => void
  onClose: () => void
  className?: string
}

const columnHelper = createColumnHelper<
  ReturnType<typeof useHyperliquidAssets>[number] & {
    priceChange: number
  }
>()

// TODO: virtualizing this would considerably improve performance
const PerpsSearchTable = ({ data, searchTerm, onSelect, onClose, className }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const router = useRouter()

  const [favoriteAssets, setFavoriteAssets] = usePerpsFavoriteAssets()

  const isDesktop = useIsDesktop()

  const columns = useMemo(() => {
    return [
      columnHelper.accessor("name", {
        header: "Symbol",
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-x-3">
              <button
                onClick={(e) => {
                  e.stopPropagation()

                  const isFavorite = favoriteAssets.includes(row.original.name)

                  if (isFavorite) {
                    setFavoriteAssets(favoriteAssets.filter((asset) => asset !== row.original.name))
                  } else {
                    setFavoriteAssets([...favoriteAssets, row.original.name])
                  }
                }}
              >
                <StarIcon
                  className={cn(
                    "size-3",
                    favoriteAssets.includes(row.original.name)
                      ? "stroke-primary"
                      : "stroke-text-muted hover:stroke-text-secondary"
                  )}
                />
              </button>
              <div className="flex items-center gap-x-2">
                <img src={getAssetLogoHyperliquid(row.original.name)} className="size-3" />
                <div className="text-xs font-medium underline">{row.original.name}</div>
                <Badge size="sm">{row.original.maxLeverage}x</Badge>
              </div>
            </div>
          )
        },
      }),
      columnHelper.accessor("midPx", {
        header: "Last Price",
        cell: ({ row }) => {
          return formatCurrency(row.original.midPx, { abbreviate: true, precision: 3 })
        },
      }),
      columnHelper.accessor("priceChange", {
        header: "24h Change",
        cell: ({ row }) => {
          return (
            <div
              className={cn({
                "text-destructive": Number(row.original.priceChange) < 0,
                "text-primary": Number(row.original.priceChange) > 0,
              })}
            >
              {formatPercentage(row.original.priceChange * 100)}
            </div>
          )
        },
      }),
      columnHelper.accessor("funding", {
        header: "8h Funding",
        cell: ({ row }) => {
          return <div>{(Number(row.original.funding) * 100).toPrecision(3)}%</div>
        },
      }),
      columnHelper.accessor("dayNtlVlm", {
        header: "Volume",
        cell: ({ row }) => {
          return formatCurrency(row.original.dayNtlVlm, { abbreviate: true })
        },
      }),
      columnHelper.accessor("openInterest", {
        header: "Open Interest",
        cell: ({ row }) => {
          return formatCurrency(row.original.openInterest, { abbreviate: true })
        },
      }),
    ]
  }, [favoriteAssets, formatCurrency, setFavoriteAssets])

  const parsedData = useMemo(() => {
    return data
      .filter((entry) => {
        return !entry.isDelisted && entry.name.toLowerCase().includes(searchTerm.toLowerCase())
      })
      .map((entry) => ({
        ...entry,
        priceChange: (Number(entry.midPx) - Number(entry.prevDayPx)) / Number(entry.midPx),
        isFavorite: favoriteAssets.includes(entry.name),
      }))
      .sort((a, b) => {
        if (a.isFavorite && !b.isFavorite) {
          return -1
        }

        if (!a.isFavorite && b.isFavorite) {
          return 1
        }

        // preserve default sort order
        return 0
      })
  }, [favoriteAssets, data, searchTerm])

  const table = useReactTable({
    data: parsedData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      columnVisibility: isDesktop
        ? undefined
        : {
            midPx: false,
            funding: false,
            openInterest: false,
          },
    },
    initialState: {
      sorting: [{ id: "dayNtlVlm", desc: true }],
    },
    debugTable: env.NODE_ENV === "development",
  })

  return (
    <div className={cn("overflow-auto", className)}>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className="px-4!"
                  header={header}
                  onSortClick={header.column.getToggleSortingHandler()}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                style={{ contentVisibility: "auto" }}
                className="cursor-pointer"
                onClick={() => {
                  onSelect?.(row.original.name)
                  router.push(`/trade/perps?asset=${row.original.name}`)
                  onClose()
                }}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="px-4! py-2.5!">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableFallback colSpan={columns.length} />
          )}
        </TableBody>
      </Table>
    </div>
  )
}

export default PerpsSearchTable
