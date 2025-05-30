"use client"

import React from "react"
import { Skull } from "lucide-react"

import { Trade, TradeStatus } from "@shotgun/types"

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

  if (!index_token.price || !liquidation_price) {
    return null
  }

  const healthPercentage = calculateHealthPercentage(
    is_long,
    average_price,
    liquidation_price,
    index_token.price
  )

  if (data.status === TradeStatus.LIQUIDATED) {
    return <Skull className="stroke-destructive size-5" />
  }

  return <LiquidationMeter percentage={healthPercentage} size={24} />
}

export default LiquidationBar
