"use client"

import React from "react"
import { Skull } from "lucide-react"

import { Trade, TradeStatus } from "../types"
import LiquidationMeter from "./LiquidationMeter"

function calculateHealthPercentage(
  isLong: boolean,
  entryPrice: number,
  liqPrice: number,
  currPrice: number
): number {
  if (isLong) {
    // If current price is at or below liquidation price, health percentage is 0%
    if (currPrice <= liqPrice) return 0

    // If current price is at or above entry price, health percentage is 100%
    if (currPrice >= entryPrice) return 100

    // Calculate the health percentage linearly between 0% and 100%
    const healthPercentage = (1 - (entryPrice - currPrice) / (entryPrice - liqPrice)) * 100

    return healthPercentage
  }

  // If current price is at or higher liquidation price, health percentage is 0%
  if (currPrice >= liqPrice) return 0

  // If current price is at or below entry price, health percentage is 100%
  if (currPrice <= entryPrice) return 100

  // Calculate the health percentage linearly between 0% and 100%
  const healthPercentage = (1 - (entryPrice - currPrice) / (entryPrice - liqPrice)) * 100

  return healthPercentage
}

interface Props {
  data: Trade
}

const LiquidationBar = ({ data }: Props) => {
  const { index_token, liquidation_price, average_price, is_long } = data

  if (!index_token.price) {
    return null
  }

  const healthPercentage = calculateHealthPercentage(
    is_long,
    average_price,
    liquidation_price,
    index_token.price
  )

  if (data.status === TradeStatus.LIQUIDATED) {
    return <Skull className="size-5 stroke-[#E9595C]" />
  }

  return <LiquidationMeter percentage={healthPercentage} />

  // if (data.status === "LIQUIDATED") {
  // return (
  //   <div className="flex h-0.5 w-full gap-0.5 rounded-full bg-[#21263D] lg:h-1">
  //     <div className={cn("size-full rounded-full", "bg-[#E57070]")} />
  //     <div className={cn("size-full rounded-full", "bg-[#E57070]")} />
  //     <div className={cn("size-full rounded-full", "bg-[#E57070]")} />
  //     <div className={cn("size-full rounded-full", "bg-[#E57070]")} />
  //     <div className={cn("size-full rounded-full", "bg-[#E57070]")} />
  //     <div className={cn("size-full rounded-full", "bg-[#E57070]")} />
  //     <div className={cn("size-full rounded-full", "bg-[#E57070]")} />
  //     <div className={cn("size-full rounded-full", "bg-[#E57070]")} />
  //   </div>
  // )}

  // return (
  //   <div className="h-0.5 w-full rounded-full bg-[#21263D] lg:h-1">
  //     <div
  //       style={{ width: `${healthPercentage}%` }}
  //       className={cn(
  //         "h-full rounded-full",
  //         healthPercentage < 10
  //           ? "bg-[#E57070]"
  //           : healthPercentage < 30
  //             ? "bg-progress"
  //             : "bg-[#80C69A]"
  //       )}
  //     />
  //   </div>
  // )
}

export default LiquidationBar
