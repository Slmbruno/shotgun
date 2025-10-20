import { useEffect, useState } from "react"

import { OrderType } from "@shotgun/types/execution"

import useSpotTradingStore from "../../useSpotTradingStore"
import TabSwitchV2 from "../TabSwitchV2"
import BuySellForm from "./BuySellForm"
import PresetSettings from "./PresetSettings"

const BuySellWidget = () => {
  const [tradeType, setTradeType] = useState<OrderType>(OrderType.BUY)

  const tokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)

  useEffect(() => {
    if (tokenAddress) {
      setTradeType(OrderType.BUY)
    }
  }, [tokenAddress])

  return (
    <div className="bg-card col-span-4 flex flex-col rounded-md border">
      <div className="p-2">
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

      <BuySellForm initialTradeType={tradeType} />

      <PresetSettings tradeType={tradeType} />
    </div>
  )
}

export default BuySellWidget
