"use client"

import React, { useMemo, useState } from "react"
import { ScrollView, View } from "react-native"
import { usePathname } from "expo-router"

import { Button } from "~/components/ui/button"
import { Checkbox } from "~/components/ui/checkbox"
import { Input } from "~/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { Switch } from "~/components/ui/switch"
import { Text } from "~/components/ui/text"

import { Filter, FILTER_DEFAULTS, Filters } from "@shotgun/constants/filters"
import { ProtocolKeys } from "@shotgun/constants/protocols"
import { statsKeysLabelMap, Tier, tierLabelMap } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

import { envEnabledProtocols } from "~/app/(traders)/perps/[address]/stats"
import ProtocolsPopover from "./ProtocolsPopover"

type Props = {
  modal?: boolean
  onSubmit?: () => void
}

const FiltersMenu = ({ /* modal = false, */ onSubmit }: Props) => {
  const [openOrders, setOpenOrders] = useState(false)
  const [tier, setTier] = useState<Tier>(Tier.ALL_TIME)
  const [protocols, setProtocols] = useState<ProtocolKeys[]>(envEnabledProtocols)
  const pathname = usePathname()
  const filters = useSettingsStore((s) => s.filters)
  const { setFilters, resetPagination } = useSettingsStore((s) => s.actions)

  const [isOpenOrders, setIsOpenOrders] = useState(openOrders)
  const [selectedTier, setSelectedTier] = useState(tier)
  const [selectedProtocols, setSelectedProtocols] = useState<ProtocolKeys[]>(protocols)

  const filterState = useMemo(
    () =>
      Object.values(filters).concat(
        Object.values(FILTER_DEFAULTS).filter((entry) => !filters[entry.filter])
      ),
    [filters]
  )

  const [activeFilters, setActiveFilters] = useState(filterState)

  const hasChanged = useMemo(() => {
    const deepCompareFilters = (arr1: Filter[], arr2: Filter[]) => {
      return JSON.stringify(arr1) === JSON.stringify(arr2)
    }

    const haveFiltersChanged = !deepCompareFilters(filterState, activeFilters)
    const haveProtocolChanged = !selectedProtocols.every((entry) => protocols.includes(entry))
    const haveProtocolsLengthChanged = selectedProtocols.length !== protocols.length
    const hasTierChanged = selectedTier !== tier
    const hasOpenOrdersChanged = isOpenOrders !== openOrders

    return (
      haveFiltersChanged ||
      hasOpenOrdersChanged ||
      hasTierChanged ||
      haveProtocolChanged ||
      haveProtocolsLengthChanged
    )
  }, [
    activeFilters,
    filterState,
    isOpenOrders,
    openOrders,
    protocols,
    selectedProtocols,
    selectedTier,
    tier,
  ])

  const handleFilterUpdate = (
    index: number,
    field: keyof Filter,
    newValue: boolean | number | string
  ) => {
    setActiveFilters((prevFilters) => {
      const newFilters = [...prevFilters]

      if (newFilters[index]) {
        newFilters[index] = {
          ...newFilters[index],
          [field]: newValue,
        }
      }

      return newFilters
    })
  }

  const handleRemoveFilter = (index: number) => {
    setActiveFilters((prev) => prev.filter((_, i) => i !== index))
  }

  const onSubmitClick = () => {
    setFilters(
      activeFilters.reduce((acc, entry) => ({ ...acc, [entry.filter]: entry }), {} as Filters)
    )

    resetPagination()

    setOpenOrders(isOpenOrders)
    setTier(selectedTier)
    setProtocols(selectedProtocols)
    // await setParams({
    //   page: 0,
    //   openOrders: isOpenOrders,
    //   tier: selectedTier,
    //   protocols: selectedProtocols,
    //   sortDir: SortDir.DESC,
    // })

    onSubmit && onSubmit()
  }

  return (
    <ScrollView className="h-full">
      <View>
        {!pathname.includes("spots") && (
          <View className="w-full flex-row items-center justify-between gap-4">
            <Text>Open Orders</Text>

            <View className="grid h-10 place-content-center">
              <Switch
                checked={isOpenOrders}
                onCheckedChange={() => setIsOpenOrders((prev) => !prev)}
              />
            </View>
          </View>
        )}

        <View className="w-full flex-row items-center gap-4">
          <Text className="flex-1">Data Since</Text>

          <View className="flex-1">
            <Select
              defaultValue={{ value: selectedTier, label: selectedTier }}
              onValueChange={(val) => setSelectedTier(val?.value as Tier)}
            >
              <SelectTrigger className="w-full justify-end">
                <SelectValue className="text-white" placeholder="Select a tier" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(Tier).map((entry) => (
                  <SelectItem key={entry} value={entry} label={entry}>
                    {tierLabelMap[entry]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </View>
        </View>

        {!pathname.includes("spots") && (
          <View className="gap-42 w-full flex-row items-center">
            <Text className="flex-1">Protocols</Text>

            <View className="flex-1">
              <ProtocolsPopover
                selectedProtocols={selectedProtocols}
                setSelectedProtocols={setSelectedProtocols}
              />
            </View>
          </View>
        )}

        {/* <form onSubmit={onSubmitClick}> */}
        {activeFilters.map((entry, index) => (
          <FilterItem
            key={entry.filter}
            index={index}
            filter={entry}
            onUpdate={handleFilterUpdate}
            onRemove={handleRemoveFilter}
            onSubmit={onSubmitClick}
          />
        ))}
        {/* </form> */}
      </View>

      <View className="bottom-0 flex-row gap-6 border-t border-white/5 p-4">
        <Button disabled={!hasChanged} onPress={onSubmitClick} className="flex-1 !bg-primary">
          <Text>Save</Text>
        </Button>
      </View>
    </ScrollView>
  )
}

const FilterItem = ({
  filter,
  index,
  onUpdate,
}: {
  filter: Filter
  index: number
  onUpdate: (index: number, field: keyof Filter, newValue: boolean | number | string) => void
  onRemove: (index: number) => void
  onSubmit: () => void
}) => {
  const [inputValue, setInputValue] = useState(String(filter.value))

  const pathname = usePathname()

  return (
    <View className="w-full flex-row gap-4 py-2">
      <View className="flex-1 flex-row items-center gap-3">
        <Checkbox
          checked={filter.isActive}
          className="p-2 hover:!bg-inherit"
          onCheckedChange={() => onUpdate(index, "isActive", !filter.isActive)}
        />
        <Text className={cn(filter.isActive ? "" : "opacity-50")}>
          {pathname.includes("spots") && statsKeysLabelMap[filter.filter] === "Avg. Vol"
            ? "Avg. Order"
            : statsKeysLabelMap[filter.filter]}
        </Text>
      </View>

      <View className="flex-1 flex-row items-center gap-2">
        <Input
          className="w-full"
          value={inputValue}
          //   disabled={!filter.isActive}
          //   inputClassname="text-right"
          //   sufix={filter.symbol}
          //   prefix={filterTypeLabelMap[filter.type]}
          onChangeText={(text) => {
            setInputValue(text)
            onUpdate(index, "value", Number(text))
          }}
        />
      </View>
    </View>
  )
}

export default FiltersMenu
