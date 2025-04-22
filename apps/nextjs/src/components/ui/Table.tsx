import * as React from "react"
import { flexRender, Header } from "@tanstack/react-table"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { SetValues } from "nuqs"

import { SortDir } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import { TableChevronIcon } from "../icons"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./Pagination"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select"
import Separator from "./Separator"
import Skeleton from "./Skeleton"

const TableWrapper = ({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) => (
  <div
    className={cn(
      "bg-card border-border relative flex size-full flex-col overflow-auto border lg:rounded-md",
      className
    )}
  >
    {children}
  </div>
)
TableWrapper.displayName = "TableWrapper"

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

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn(
      "text-xxs border-border sticky top-0 z-10 border-b lg:text-sm [&_th:first-child]:pl-4 [&_th:last-child]:pr-4",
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
          "flex w-full items-center gap-1 truncate px-2 py-1.5 text-xs font-normal lg:px-4 lg:py-[10px] [&:has([role=checkbox])]:pr-0",
          header.column.getCanSort() ? "cursor-pointer select-none" : "pointer-events-none",
          isBeingSorted ? "text-foreground font-semibold" : "text-muted-foreground",
          className
        )}
        {...props}
      >
        {header.isPlaceholder ? null : (
          <>
            {flexRender(header.column.columnDef.header, header.getContext())}

            {isBeingSorted ? (
              <div className={cn("shrink-0 space-y-0.5")}>
                <TableChevronIcon
                  className={cn("fill-primary transition-transform duration-150", {
                    "translate-y-1.5 rotate-180": sortDir === SortDir.ASC,
                    "translate-y-0 rotate-360": sortDir === SortDir.DESC,
                  })}
                />

                <TableChevronIcon
                  className={cn(
                    "fill-foreground shrink-0 rotate-180 transition-transform duration-150",
                    {
                      "-translate-y-1.5 rotate-360": sortDir === SortDir.ASC,
                      "translate-y-0 rotate-180": sortDir === SortDir.DESC,
                    }
                  )}
                />
              </div>
            ) : header.column.getCanSort() ? (
              <div className={cn("space-y-0.5")}>
                <TableChevronIcon className="fill-muted-foreground shrink-0" />
                <TableChevronIcon className="fill-muted-foreground shrink-0 rotate-180" />
              </div>
            ) : null}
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
  pageCap?: number
}

// TODO: review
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
      pageCap = 3,
      ...props
    },
    ref
  ) => {
    const sizes = ["20", "50", "100"]
    const pageSizes = sizes.includes(pageSize.toString()) ? sizes : [pageSize.toString(), ...sizes]

    const pageNumberIs0 = !hasData || total === 0

    const totalPages = Math.ceil((total ?? 0) / pageSize)
    const startPage = Math.max(0, Math.min(page - 1, totalPages - pageCap))
    const pages = Array.from({ length: pageCap }, (_, i) => startPage + i)

    return (
      <div
        ref={ref}
        className={cn(
          "border-border flex items-center border-t px-4 py-1 text-xs whitespace-nowrap lg:px-4",
          showTotal ? "justify-between" : "justify-end",
          className
        )}
        {...props}
      >
        {showTotal && (
          <p className="text-muted-foreground">
            {formatAmount(total, { decimals: 0 })} {label}
          </p>
        )}

        <div className="flex items-center">
          {showPageSize && (
            <>
              <Select
                disabled={pageNumberIs0}
                defaultValue={String(pageSize)}
                onValueChange={async (val) => {
                  resetPagination && resetPagination()
                  await setParams({ page: 0, pageSize: Number(val) })
                }}
              >
                <SelectTrigger size="sm" className="border-none! lg:w-[54px]">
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
              <Separator orientation="vertical" className="mx-6 h-5" />
            </>
          )}

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    void setParams({ page: page - 1 })
                  }}
                  className={cn("cursor-pointer", {
                    "pointer-events-none opacity-50": page + 1 === 1 || pageNumberIs0,
                    "pointer-events-none": isLoading,
                  })}
                >
                  {isLoading ? (
                    <div className="flex size-4 items-center justify-center">
                      <Skeleton className="size-3" />
                    </div>
                  ) : (
                    <>
                      <ChevronLeft className="size-4" />
                      <span>Previous</span>
                    </>
                  )}
                </PaginationPrevious>
              </PaginationItem>

              {isLoading ? (
                <>
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#" className="pointer-events-none">
                      <div className="flex size-9 items-center justify-center">
                        <Skeleton className="size-7" />
                      </div>
                    </PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#" className="pointer-events-none">
                      <div className="flex size-9 items-center justify-center">
                        <Skeleton className="size-7" />
                      </div>
                    </PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#" className="pointer-events-none">
                      <div className="flex size-9 items-center justify-center">
                        <Skeleton className="size-7" />
                      </div>
                    </PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                </>
              ) : totalPages <= pageCap ? (
                Array.from({ length: totalPages }, (_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        void setParams({ page: i })
                      }}
                      isActive={page === i}
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))
              ) : (
                <>
                  {page > 1 && (
                    <PaginationItem>
                      <PaginationEllipsis />
                    </PaginationItem>
                  )}

                  {pages.map((pageNum) => (
                    <PaginationItem key={pageNum}>
                      <PaginationLink
                        href="#"
                        onClick={(e) => {
                          e.preventDefault()
                          void setParams({ page: pageNum })
                        }}
                        isActive={page === pageNum}
                      >
                        {pageNum + 1}
                      </PaginationLink>
                    </PaginationItem>
                  ))}

                  {page < totalPages - 3 && (
                    <PaginationItem>
                      <PaginationEllipsis />
                    </PaginationItem>
                  )}
                </>
              )}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    void setParams({ page: page + 1 })
                  }}
                  className={cn("cursor-pointer", {
                    "pointer-events-none": isLoading,
                    "pointer-events-none opacity-50":
                      pageNumberIs0 || page + 1 === Math.ceil(Number(total) / pageSize),
                  })}
                >
                  {isLoading ? (
                    <div className="flex size-4 items-center justify-center">
                      <Skeleton className="size-3" />
                    </div>
                  ) : (
                    <>
                      <span>Next</span>
                      <ChevronRight className="size-4" />
                    </>
                  )}
                </PaginationNext>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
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
        "border-border hover:bg-accent flex w-full cursor-pointer lg:border-b [&_td:first-child]:pl-4 [&_td:last-child]:pr-4",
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
>(({ className, ...props }, ref) => (
  <tr ref={ref} className={cn("flex w-full", className)} {...props} />
))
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
  <caption ref={ref} className={cn("text-muted-foreground mt-4 text-sm", className)} {...props} />
))
TableCaption.displayName = "TableCaption"

const TableFallback = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement> & { colSpan: number; text?: string }
>(({ colSpan, className, text, ...props }, ref) => (
  <tr ref={ref} className={cn("grid h-full place-content-center", className)} {...props}>
    <td colSpan={colSpan} className="text-muted-foreground text-base">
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
