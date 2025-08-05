"use client"

import React, { useMemo, useState } from "react"
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Image } from "expo-image"
import { FlashList } from "@shopify/flash-list"

import { useDebounce } from "@shotgun/hooks"
import { useFRQuery } from "@shotgun/hooks/funding-rate"

import SearchTokenDialog from "../components/SearchTokenDialog"
import TabButton from "~/components/TabButton"
import { Button } from "~/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"
import { Text } from "~/components/ui/text"

import { allProtocols, PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { ExchangeType, exchangeTypeLabelMap } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { Share2 } from "../lib/icons/Share2"
import { Star } from "../lib/icons/Star"
import FRCell from "./FRCell"

const PAGE_SIZE = 10
const MIN_COLUMN_WIDTHS = [
  120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120,
]

// type Props = {
//   protocols: PerpsProtocolKeys[]
//   setProtocols: (protocols: PerpsProtocolKeys[]) => void
// }

const FundingRateTable = () => {
  const [protocols] = useState<PerpsProtocolKeys[]>(allProtocols)

  const [page] = useState(0)
  const [inputValue, setInputValue] = useState("")
  const [primaryTab, setPrimaryTab] = useState(ExchangeType.BOTH)

  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()

  const [debouncedInput] = useDebounce(inputValue, 500)

  const favorites = useSettingsStore((s) => s.favorites.fr)
  const { toggleFRFavorite } = useSettingsStore((s) => s.actions)

  const { data: tableData } = useFRQuery(perpsApiBaseUrl, {
    exchange: primaryTab,
    offset: PAGE_SIZE * page,
    limit: PAGE_SIZE,
    protocols,
    tokenFilter: debouncedInput,
  })

  const data = useMemo(() => tableData?.data ?? [], [tableData])

  const columnWidths = useMemo(() => {
    return MIN_COLUMN_WIDTHS.map((minWidth) => {
      const evenWidth = width / MIN_COLUMN_WIDTHS.length
      return evenWidth > minWidth ? evenWidth : minWidth
    })
  }, [width])

  return (
    <>
      <View className="mb-3 flex-row items-center justify-between p-3">
        <View className="flex-row items-center gap-3">
          {Object.values(ExchangeType).map((tab, index) => (
            <TabButton key={index} active={primaryTab === tab} onPress={() => setPrimaryTab(tab)}>
              {exchangeTypeLabelMap[tab]}
            </TabButton>
          ))}
        </View>

        <View className="flex-row items-center gap-4">
          <SearchTokenDialog onSubmitClick={setInputValue} />

          {/* <ExchangesDialog setProtocols={setProtocols} /> */}

          <Button
            size="icon"
            variant="outline" /* onClick={() => copyClipboard(window.location.href)} */
          >
            <Share2 size={16} className="stroke-text-secondary" />
          </Button>
        </View>
      </View>

      <ScrollView horizontal bounces={false} showsHorizontalScrollIndicator={false}>
        <Table aria-labelledby="funding-rate-heatmap-table" className="rounded-xl bg-white/[0.02]">
          <TableHeader>
            <TableRow>
              <TableHead style={{ width: columnWidths[0] }}>
                <Text>Token</Text>
              </TableHead>

              {protocols
                .filter((key) => !PERPS_PROTOCOLS[key].noFR)
                .map((key) => (
                  <TableHead key={key} style={{ width: columnWidths[1] }}>
                    <View className="w-full flex-row items-center gap-2">
                      <Image
                        alt=""
                        style={{ width: 16, height: 16 }}
                        // src={PERPS_PROTOCOLS[key].image}
                        source={
                          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-require-imports
                          require(`~/../assets/images/protocols/GMX_V1-logo.png`)
                        }
                        className="size-4 rounded-full"
                      />

                      <Text>{PERPS_PROTOCOLS[key].name}</Text>
                    </View>
                  </TableHead>
                ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            <FlashList
              data={data}
              estimatedItemSize={45}
              contentContainerStyle={{
                paddingBottom: insets.bottom,
              }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                return (
                  <TableRow className={cn("active:bg-secondary items-center")}>
                    <TableCell style={{ width: columnWidths[0] }} className="p-0!">
                      <View className="flex-row items-center gap-1.5 px-3 py-2">
                        <Pressable onPress={() => toggleFRFavorite(item.token.denom)}>
                          <Star
                            className={cn(
                              "mr-1 size-3",
                              favorites.includes(item.token.denom)
                                ? "stroke-primary"
                                : "stroke-muted-foreground"
                            )}
                            size={16}
                          />
                        </Pressable>

                        <Image
                          source={item.token.image ?? ""}
                          style={{ width: 20, height: 20 }}
                          className="border-border size-4 rounded-full border"
                        />
                        <Text>{item.token.denom}</Text>
                      </View>
                    </TableCell>

                    {protocols
                      .filter((key) => !PERPS_PROTOCOLS[key].noFR)
                      .map((key) => (
                        <TableCell
                          key={PERPS_PROTOCOLS[key].name}
                          style={{ width: columnWidths[1] }}
                          className="p-0!"
                        >
                          <FRCell data={item} protocol={PERPS_PROTOCOLS[key].key} />
                        </TableCell>
                      ))}
                  </TableRow>
                )
              }}
            />
          </TableBody>
        </Table>
      </ScrollView>
    </>
  )
}

export default FundingRateTable
