import { useEffect, useState } from "react"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import useSpotTradingStore from "../../useSpotTradingStore"
import BuySellFormMobile from "../BuySellMobileForm"
import TabSwitchV2 from "../TabSwitchV2"
import BuySellForm from "./BuySellForm"
import PresetSettings from "./PresetSettings"

const BuySellWidget = () => {
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")

  const tokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)

  useEffect(() => {
    if (tokenAddress) {
      setTradeType("buy")
    }
  }, [tokenAddress])

  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <div className="bg-card col-span-4 flex flex-col rounded-md border">
        <div className="p-2">
          <TabSwitchV2
            role="buy-sell-tab-primary"
            activeTab={tradeType}
            onChange={(value) => setTradeType(value)}
            className="font-semibold"
            tabs={[
              { label: "Buy", value: "buy" },
              { label: "Sell", value: "sell" },
            ]}
          />
        </div>

        <BuySellForm initialTradeType={tradeType} />

        <PresetSettings tradeType={tradeType} />
      </div>
    )
  }
  return (
    <>
      <div className="p-2">
        <TabSwitchV2
          role="buy-sell-tab-primary"
          activeTab={tradeType}
          onChange={(value) => setTradeType(value)}
          className="font-semibold"
          tabs={[
            { label: "Buy", value: "buy" },
            { label: "Sell", value: "sell" },
          ]}
        />
      </div>

      <BuySellFormMobile tradeType={tradeType} />
    </>
  )
}

export default BuySellWidget
