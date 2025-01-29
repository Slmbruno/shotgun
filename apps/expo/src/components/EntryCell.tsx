"use client"

import React from "react"
import { View } from "react-native"
import { Image } from "expo-image"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Trade } from "@shotgun/types"

import { Text } from "./ui/text"

interface Props {
  data: Trade
}

const EntryCell = ({ data }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <View className="gap-0.5">
      <View className="flex-1 shrink-0 flex-row items-center gap-1.5">
        <Text className={`${data.is_long ? "text-[#80C69A]" : "text-destructive-light"}`}>
          {data.is_long ? "L" : "S"}
        </Text>

        <View className="h-2 w-px bg-background-surface3" />

        <Image
          source={data.index_token.image}
          //   className="size-3 shrink-0 rounded-full border border-border"
          style={{ width: 16, height: 16 }}
        />
      </View>

      <Text>{formatCurrency(data.average_price, { abbreviate: true, precision: 2 })}</Text>
    </View>
  )
}

export default EntryCell
