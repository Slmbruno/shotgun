import * as React from "react"
import { flexRender, Header } from "@tanstack/react-table"
import { ChevronDown, ChevronLeft, ChevronRight, Filter } from "lucide-react"
import { SetValues } from "nuqs"

import { SortDir } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import { Popover, PopoverContent, PopoverTrigger } from "./Popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select"
import Skeleton from "./Skeleton"

const Table = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement> & { wrapperClassname?: string }
>(({ className, wrapperClassname = "", ...props }, ref) => (
  <div className={cn("custom-scrollbar relative size-full overflow-auto", wrapperClassname)}>
    <table
      ref={ref}
      className={cn("size-full caption-bottom border-collapse", className)}
      {...props}
    />
  </div>
))
Table.displayName = "Table"

const TableWrapper = ({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) => (
  <div
    className={cn("flex size-full flex-col overflow-auto rounded-2xl bg-white/[0.02]", className)}
  >
    {children}
  </div>
)
Table.displayName = "TableWrapper"

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn(
      "text-xxs sticky top-0 z-10 border-b border-white/5 lg:text-sm [&_th:first-child]:pl-4 [&_th:last-child]:pr-4",
      className
    )}
    {...props}
  />
))

TableHeader.displayName = "TableHeader"

type TableHeadProps<T> = {
  header: Header<T, unknown>
  sortBy?: string | null
  sortDir?: SortDir
} & React.ThHTMLAttributes<HTMLTableCellElement>

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps<any>>(
  ({ className, sortBy, sortDir, header, ...props }, ref) => {
    const isBeingSorted = header.column.getCanSort() && sortBy === header.id

    return (
      <th
        ref={ref}
        colSpan={header.colSpan}
        className={cn(
          "flex w-full items-center gap-1 truncate px-2 py-1.5 font-normal lg:px-4 lg:py-[10px] [&:has([role=checkbox])]:pr-0",
          header.column.getCanSort() ? "cursor-pointer select-none" : "pointer-events-none",
          isBeingSorted ? "font-bold" : "text-[#ABAEB9]",
          className
        )}
        {...props}
      >
        {header.isPlaceholder ? null : (
          <>
            {isBeingSorted && (
              <div
                className={cn("transition-transform duration-200", {
                  "rotate-180": sortDir === SortDir.ASC,
                })}
              >
                <ChevronDown size={12} className="stroke-primary" />
              </div>
            )}

            {flexRender(header.column.columnDef.header, header.getContext())}

            {isBeingSorted && (
              <Popover>
                <PopoverTrigger>
                  <Filter size={12} className="stroke-text-muted hover:stroke-white" />
                </PopoverTrigger>
                <PopoverContent>Popover</PopoverContent>
              </Popover>
            )}
          </>
        )}
      </th>
    )
  }
)
TableHead.displayName = "TableHead"

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn("relative text-xs lg:text-sm", className)} {...props} />
))
TableBody.displayName = "TableBody"

type Props = {
  pageSize: number
  showPageSize?: boolean
  total?: number
  page: number
  hasData: boolean
  isLoading: boolean
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setParams: SetValues<any>
  showTotal?: boolean
  label?: string
  classname?: string
  resetPagination?: () => void
}

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement> & Props
>(
  (
    {
      className,
      total,
      pageSize,
      page,
      hasData,
      label = "Traders found",
      isLoading,
      showTotal = true,
      showPageSize = true,
      resetPagination,
      setParams,
      ...props
    },
    ref
  ) => {
    const pageSizes =
      pageSize === 20 ? ["20", "50", "100"] : [pageSize.toString(), "20", "50", "100"]

    const pageNumberIs0 = !hasData || total === 0

    return (
      <div
        ref={ref}
        className={cn(
          "flex items-center whitespace-nowrap border-t border-border-secondary py-1 pl-3 text-xs lg:px-4 lg:py-2",
          showTotal ? "justify-between" : "justify-end",
          className
        )}
        {...props}
      >
        {showTotal && (
          <p className="text-[#ABAEB9]">
            {formatAmount(total, { decimals: 0 })} {label}
          </p>
        )}

        <div className="flex items-center">
          {showPageSize && (
            <>
              <p className="mr-4 hidden text-[#ABAEB9] lg:block">Results Per Page</p>

              <Select
                disabled={pageNumberIs0}
                defaultValue={String(pageSize)}
                onValueChange={async (val) => {
                  resetPagination && resetPagination()
                  await setParams({ page: 0, pageSize: Number(val) })
                }}
              >
                <SelectTrigger size="sm" className="!border-none lg:w-[54px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizes.map((entry) => (
                    <SelectItem key={entry} value={entry}>
                      {entry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="mx-6 flex h-6 w-px bg-white/5" />
            </>
          )}

          <div className="flex items-center gap-4">
            <button
              onClick={() => setParams({ page: page - 1 })}
              disabled={page + 1 === 1 || pageNumberIs0}
              className="p-[6px] text-text-secondary hover:bg-hover disabled:pointer-events-none disabled:text-text-muted"
            >
              <ChevronLeft size={20} />
            </button>

            {isLoading ? (
              <div className="flex">
                <Skeleton className="h-[14px] w-2" />/<Skeleton className="h-[14px] w-2" />
              </div>
            ) : (
              <p>
                {pageNumberIs0 ? 0 : page + 1}
                <span className="text-[#C7CDDA]">/{Math.ceil((total ?? 0) / pageSize)}</span>
              </p>
            )}

            <button
              onClick={() => setParams({ page: page + 1 })}
              disabled={pageNumberIs0 || page + 1 === Math.ceil(Number(total) / pageSize)}
              className="p-[6px] text-text-secondary hover:bg-hover disabled:pointer-events-none disabled:text-text-muted"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    )
  }
)
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        "flex w-full cursor-pointer border-b border-white/5 [&_td:first-child]:pl-4 [&_td:last-child]:pr-4",
        className
      )}
      {...props}
    />
  )
)
TableRow.displayName = "TableRow"

const HeaderTableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => <tr ref={ref} className={cn("flex", className)} {...props} />)
HeaderTableRow.displayName = "HeaderTableRow"

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      "flex items-center truncate p-2 lg:px-4 lg:py-[10px] [&:has([role=checkbox])]:pr-0",
      className
    )}
    {...props}
  />
))
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption ref={ref} className={cn("mt-4 text-sm text-muted-foreground", className)} {...props} />
))
TableCaption.displayName = "TableCaption"

const TableFallback = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement> & { colSpan: number; text?: string }
>(({ colSpan, className, text, ...props }, ref) => (
  <tr ref={ref} className={cn("grid h-full place-content-center", className)} {...props}>
    <td colSpan={colSpan} className="text-base text-text-muted">
      {text ?? "No results found."}
    </td>
  </tr>
))
TableFallback.displayName = "TableFallback"

export {
  Table,
  TableHeader,
  HeaderTableRow,
  TableBody,
  TableWrapper,
  TableFooter,
  TableHead,
  TableFallback,
  TableRow,
  TableCell,
  TableCaption,
}
