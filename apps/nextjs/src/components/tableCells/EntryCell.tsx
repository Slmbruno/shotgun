"use client"

import React from "react"
import { Row } from "@tanstack/react-table"

import { useCurrencyFormatter, useIsDesktop } from "../../hooks"

import { Trade } from "@shotgun/types"

import { Image } from "../ui"

interface Props {
  row: Row<Trade>
  denom?: boolean
}

const EntryCell = ({ row, denom = true }: Props) => {
  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  if (isDesktop)
    return (
      <div className="flex shrink-0 items-center">
        {/* <p className={`${row.original.is_long ? "text-[#80C69A]" : "text-destructive-light"}`}>
          {row.original.is_long ? "L" : "S"}
        </p> 
        <div className="mx-1.5 h-2 w-px bg-background-surface3" />*/}
        <Image
          alt=""
          src={row.original.index_token.image ?? ""}
          className="size-4 shrink-0 rounded-full border border-border"
        />
        {denom && <p className="ml-1">{row.original.index_token.denom}</p>}

        <div className="mx-1.5 h-2 w-px bg-background-surface3" />

        <p>
          {formatCurrency(row.original.average_price, {
            abbreviate: true,
            precision: 2,
          })}
        </p>
      </div>
    )

  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex shrink-0 items-center gap-1.5">
        <p className={`${row.original.is_long ? "text-[#80C69A]" : "text-destructive-light"}`}>
          {row.original.is_long ? "L" : "S"}
        </p>

        <div className="h-2 w-px bg-background-surface3" />

        <Image
          alt=""
          src={row.original.index_token.image ?? ""}
          className="size-3 shrink-0 rounded-full border border-border"
        />
      </div>

      <p>
        {formatCurrency(row.original.average_price, {
          abbreviate: true,
          precision: 2,
        })}
      </p>
    </div>
  )
}

export default EntryCell
