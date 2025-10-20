import React, { useMemo, useState } from "react"
import Image from "next/image"
import { Check, Pen, X } from "lucide-react"

import { Button, Input, Separator, Slider } from "~/components/ui"
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "~/components/ui/Drawer"
import WalletsDropdown from "~/components/WalletsDropdown"

import { OrderType } from "@shotgun/types/execution"
import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

import useSpotTradingStore from "../useSpotTradingStore"
import PresetSettings from "./BuySellWidget/PresetSettings"
import ClickableInput from "./ClickableInput"
import CurrentPresetListing from "./CurrentPresetListing"
import TabSwitchV2 from "./TabSwitchV2"
import { useInstantTradingButtons } from "./useInstantTradingButtons"

export const MIN_SOL_BUY_AMOUNT = 100000 / 10e9

// TODO: add Advanced tab as "Adv."
const filterTabs = ["Market", "Limit"] as const
type FilterTab = (typeof filterTabs)[number]

const BuySellFormMobile = () => {
  const [filterTab, setFilterTab] = useState<FilterTab>("Market")
  const [tradeType, setTradeType] = useState<OrderType>(OrderType.BUY)
  const [limitMktCapPct, setLimitMktCapPct] = useState(tradeType === OrderType.BUY ? "-10" : "100")
  const presets = useSettingsStore((s) => s.trading.presets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const realtimeTokenInfo = useSpotTradingStore((s) => s.realTimeTokenInfo)
  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const currentMktCap = useMemo(() => tokenInfo?.pool.market_cap ?? 0, [tokenInfo])
  const [limitMktCap, setLimitMktCap] = useState(Math.floor(currentMktCap).toString())

  const isBuy = tradeType === OrderType.BUY

  const {
    isEditing,
    editingBuyValues,
    editingSellValues,
    editingBuyIndex,
    editingSellIndex,
    tradeMode,
    instantTradingAmounts,
    solPrice,
    setEditingBuyIndex,
    setEditingSellIndex,
    handleEditStart,
    handleEditCancel,
    handleEditSave,
    handleBuyValueChange,
    handleSellValueChange,
    handleInputBlur,
    switchTradeMode,
    onSwap,
  } = useInstantTradingButtons()

  const buyButtons = useMemo(() => {
    if (isEditing) return editingBuyValues

    return instantTradingAmounts.buyAmounts.slice(0, 4)
  }, [editingBuyValues, instantTradingAmounts.buyAmounts, isEditing])

  const sellButtons = useMemo(() => {
    if (isEditing) return editingSellValues

    if (tradeMode === "percent") return instantTradingAmounts.sellPercentages.slice(0, 4)

    return instantTradingAmounts.sellAmounts.slice(0, 4)
  }, [
    editingSellValues,
    instantTradingAmounts.sellAmounts,
    instantTradingAmounts.sellPercentages,
    isEditing,
    tradeMode,
  ])

  return (
    <>
      <div className="flex w-full items-center justify-between border-t px-4 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <WalletsDropdown trading chevron={false} />

          {tradeType === OrderType.SELL && (
            <Button
              variant="ghost"
              size="icon"
              className="size-6! p-0!"
              onClick={() => switchTradeMode(4)}
            >
              {tradeMode === "percent" ? (
                "%"
              ) : (
                <Image
                  src="/Solana.svg"
                  alt="SOL"
                  width={12}
                  height={12}
                  className="size-3 shrink-0"
                />
              )}
            </Button>
          )}

          {isEditing ? (
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="size-6! p-0!"
                onClick={() => handleEditSave(4)}
              >
                <Check className="size-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-6! p-0!"
                onClick={handleEditCancel}
              >
                <X className="size-3" />
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              className="size-6! p-0!"
              onClick={() => handleEditStart(4)}
            >
              <Pen className="size-3" />
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Drawer>
            <DrawerTrigger className="flex items-center gap-1">
              <p className="text-foreground-secondary text-xs font-bold">{filterTab}</p>
            </DrawerTrigger>
            <DrawerContent className="h-[calc(100dvh-80%)]">
              <DrawerTitle className="p-4">Select Trading Mode</DrawerTitle>
              {filterTabs.map((entry, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between px-3 py-1.5"
                  onClick={() => setFilterTab(entry)}
                >
                  <p>{entry}</p>
                  {filterTab === entry && <Check className="stroke-primary size-3" />}
                </div>
              ))}
            </DrawerContent>
          </Drawer>

          <TabSwitchV2
            role="buy-sell-tab-primary"
            activeTab={tradeType}
            onChange={(value) => setTradeType(value)}
            className="font-semibold"
            tabs={[
              { label: "Buy", value: OrderType.BUY },
              { label: "Sell", value: OrderType.SELL },
            ]}
          />
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 px-4 pt-3 pb-4">
        <div className="grid w-full grid-cols-4 gap-1.5">
          {tradeType === OrderType.BUY
            ? buyButtons.map((value, key) => (
                <ClickableInput
                  key={key}
                  onInputClick={async () => {
                    if (isEditing) {
                      setEditingBuyIndex(key)
                    } else {
                      await onSwap(value, OrderType.BUY, tradeMode)
                    }
                  }}
                  editMode={isEditing && editingBuyIndex === key}
                  type="text"
                  inputClassname={cn("text-center", {
                    "text-positive cursor-pointer! font-semibold": !isEditing,
                  })}
                  value={value}
                  onChange={(e) => handleBuyValueChange(key, e.target.value)}
                  onBlur={handleInputBlur}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleInputBlur()
                    }
                  }}
                  prefix={
                    <Image
                      src="/Solana.svg"
                      alt=""
                      width={12}
                      height={12}
                      className="size-3 shrink-0"
                    />
                  }
                  className={`h-8 text-center text-xs font-bold ${
                    isEditing ? "border-blue-400" : "border-positive hover:bg-positive/10"
                  }`}
                  autoFocus={isEditing && editingBuyIndex === key}
                />
              ))
            : sellButtons.map((amount, key) => (
                <ClickableInput
                  key={key}
                  onInputClick={async () => {
                    if (isEditing) {
                      setEditingSellIndex(key)
                    } else {
                      const valueInToken =
                        tradeMode === "fixed"
                          ? (Number(amount) * (solPrice.data?.price ?? 0)) /
                            (realtimeTokenInfo?.pool.price ?? 0)
                          : Number(amount)

                      await onSwap(valueInToken.toString(), OrderType.SELL, tradeMode)
                    }
                  }}
                  editMode={isEditing && editingSellIndex === key}
                  type="text"
                  value={amount}
                  onChange={(e) => handleSellValueChange(key, e.target.value)}
                  onBlur={handleInputBlur}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleInputBlur()
                  }}
                  inputClassname={cn("text-center", {
                    "text-destructive cursor-pointer! font-semibold": !isEditing,
                  })}
                  className={`h-8 text-xs font-bold ${
                    isEditing ? "border-blue-400" : "border-destructive hover:bg-destructive/10"
                  }`}
                  {...(tradeMode === "percent" && { suffix: "%" })}
                  autoFocus={isEditing && editingSellIndex === key}
                />
              ))}
        </div>

        {filterTab === "Limit" && (
          <div className="w-full">
            <Input
              suffix="$"
              type="number"
              value={limitMktCap}
              className="w-full"
              placeholder={currentMktCap.toString()}
              onChange={(e) => {
                const mktCap = Math.floor(Number(e.target.value.replace(/[^0-9.]/g, ""))).toString()
                setLimitMktCap(mktCap)
              }}
            />

            <div className="mt-3 flex items-center gap-2">
              <span className="text-foreground-tertiary text-xs">{isBuy ? "-1%" : "+1%"}</span>

              <Slider
                className=""
                min={isBuy ? 1 : 1}
                max={isBuy ? 99 : 100}
                step={1}
                onValueChange={(e) => {
                  if (e[0] === undefined) return

                  const pctNum = isBuy ? -Number(e[0]) : Number(e[0])
                  const mktCapPct = pctNum.toString()
                  const mktCap = Math.floor(currentMktCap * (1 + pctNum / 100)).toString()

                  setLimitMktCapPct(mktCapPct)
                  setLimitMktCap(mktCap)
                }}
                value={[Math.abs(Number(limitMktCapPct)) || (isBuy ? 10 : 100)]}
              />

              <span className="text-foreground-tertiary text-xs">{isBuy ? "-99%" : "+100%"}</span>

              <div className="w-[164px]">
                <Input
                  type="number"
                  suffix="%"
                  value={
                    Number.isFinite(Number(limitMktCapPct)) ? limitMktCapPct : isBuy ? -10 : 100
                  }
                  onChange={(e) => {
                    const pct = Number(e.target.value)
                    let mCapPct = e.target.value

                    if (isBuy) {
                      mCapPct = pct < -99 ? "-99" : pct > -1 ? "-1" : e.target.value
                    } else {
                      mCapPct = pct < 1 ? "1" : pct > 100 ? "100" : e.target.value
                    }

                    const mCap = Math.floor(currentMktCap * (1 + Number(mCapPct) / 100))

                    setLimitMktCapPct(mCapPct)
                    setLimitMktCap(mCap < 0 ? "0" : mCap.toString())
                  }}
                />
              </div>
            </div>
          </div>
        )}

        <Drawer>
          <DrawerTrigger className="flex items-center gap-1">
            <p className="text-primary">{activePreset}</p>
            <Separator orientation="vertical" className="h-3" />
            <CurrentPresetListing currentPreset={presets[activePreset][tradeType]} />
          </DrawerTrigger>
          <DrawerContent className="h-[calc(100dvh-50%)]">
            <DrawerTitle className="p-4">Preset Settings</DrawerTitle>
            <PresetSettings tradeType={tradeType} />
          </DrawerContent>
        </Drawer>
      </div>
    </>
  )
}

export default BuySellFormMobile
