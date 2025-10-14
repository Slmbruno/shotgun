"use client"

import { useMemo } from "react"
import Image from "next/image"

import { useSolPrice } from "@shotgun/hooks"

import { Cell } from "~/components/tableCells"

import { OrderType } from "@shotgun/types/execution"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import { solanaApiBaseUrl } from "~/constants"
import { useTablesStore } from "~/stores/tableDateFormat"

type SolArgs = {
  isSol: true
}

type TokenArgs = {
  isSol: false
  tokenPrice: number
}

type Props = {
  amount: number
  value: number
  tableId: string
  type: OrderType
  tx?: string
} & (SolArgs | TokenArgs)

const AmountCell = (props: Props) => {
  const { amount, value, tableId, type, isSol, tx } = props

  const tableFormats = useTablesStore((s) => s.tableFormats)

  const solPriceData = useSolPrice(solanaApiBaseUrl)

  const isToggled = tableFormats[tableId] ?? true

  const solAmount = useMemo(() => {
    if (isSol) return amount

    const solPrice = solPriceData.data?.price ?? 0

    return (amount * props.tokenPrice) / solPrice
  }, [amount, isSol, solPriceData.data?.price, props])

  if (isToggled) {
    return (
      <Cell
        value={value}
        precision={4}
        className={cn(type === OrderType.BUY ? "text-positive" : "text-destructive")}
      />
    )
  }

  if (
    tx ===
    "2vU3Z8VBYUAJEPWs9sTX6NziU8EJgywG6o5UFwsJ7orRdnsW8bEK5HUMcdgajW7PF8Uuv7TdUrTRjMMZaRj42iKS"
  ) {
    console.log("solAmount", solAmount)
    console.log("formatted ", formatAmount(solAmount))
  }
  return (
    <div className="flex items-center gap-1">
      <Image src="/Solana.svg" alt="solana" width={12} height={12} className="size-3 opacity-60" />

      <p className={cn(type === OrderType.BUY ? "text-positive" : "text-destructive")}>
        {formatAmount(solAmount)}
      </p>
    </div>
  )
}

export default AmountCell
