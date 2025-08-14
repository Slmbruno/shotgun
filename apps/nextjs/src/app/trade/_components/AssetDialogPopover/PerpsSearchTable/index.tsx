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

import { useHyperliquidAssets, usePerpsFavoriteAssets } from "~/app/trade/perps/_hooks"

import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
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
  TableWrapper,
} from "~/components/ui/Table"

import { cn } from "@shotgun/utils"

import { getAssetLogoHyperliquid } from "~/app/trade/perps/utils"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"

type Props = {
  data: ReturnType<typeof useHyperliquidAssets>
  searchTerm: string
  onClose: () => void
  className?: string
}

const columnHelper = createColumnHelper<
  ReturnType<typeof useHyperliquidAssets>[number] & {
    priceChange: number
  }
>()

// TODO: virtualizing this would considerably improve performance
const PerpsSearchTable = ({ data, searchTerm, onClose, className }: Props) => {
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
                      ? "fill-primary-yellow stroke-primary-yellow hover:fill-primary-yellow/20"
                      : "fill-border-secondary stroke-border-secondary hover:stroke-primary-yellow"
                  )}
                />
              </button>
              <div className="flex items-center gap-x-2">
                <Image src={getAssetLogoHyperliquid(row.original.name)} className="size-3" />
                <div className="text-xs font-medium underline">{row.original.name}</div>
                <Badge size="sm">{row.original.maxLeverage}x</Badge>
              </div>
            </div>
          )
        },
      }),
      columnHelper.accessor("midPx", {
        header: "Last Price",
        cell: ({ row }) => (
          <Cell
            value={row.original.midPx}
            colorCoded={false}
            precision={3}
            className="text-foreground-secondary"
          />
        ),
      }),
      columnHelper.accessor("priceChange", {
        header: "24h Change",
        cell: ({ row }) => (
          <Cell value={row.original.priceChange * 100} percentage signed decimals={2} />
        ),
      }),
      columnHelper.accessor("funding", {
        header: "8h Funding",
        cell: ({ row }) => (
          <Cell
            value={Number(row.original.funding) * 100}
            precision={3}
            colorCoded={false}
            className="text-foreground-secondary"
          />
        ),
      }),
      columnHelper.accessor("dayNtlVlm", {
        header: "Volume",
        cell: ({ row }) => (
          <Cell
            value={row.original.dayNtlVlm}
            colorCoded={false}
            className="text-foreground-secondary"
          />
        ),
      }),
      columnHelper.accessor("openInterest", {
        header: "Open Interest",
        cell: ({ row }) => (
          <Cell
            value={row.original.openInterest}
            colorCoded={false}
            className="text-foreground-secondary"
          />
        ),
      }),
    ]
  }, [favoriteAssets, setFavoriteAssets])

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
    <TableWrapper className={cn("border-none bg-transparent!", className)}>
      <table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <HeaderTableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className={cn("px-4!", header.id === "name" ? "flex-1" : "flex-[0.5]")}
                  header={header}
                  onSortClick={() => header.column.getToggleSortingHandler()}
                />
              ))}
            </HeaderTableRow>
          ))}
        </TableHeader>
      </table>
      <Table>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                style={{ contentVisibility: "auto" }}
                className="cursor-pointer"
                onClick={() => {
                  router.push(`/trade/perps?asset=${row.original.name}`)
                  onClose()
                }}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "px-4! py-2.5!",
                      cell.column.id === "name" ? "flex-1" : "flex-[0.5]"
                    )}
                  >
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
    </TableWrapper>
  )
}

export default PerpsSearchTable
