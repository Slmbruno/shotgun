import { useState } from "react"

import TabSwitchV2 from "../TabSwitchV2"
import BuySellForm from "./BuySellForm"
import PresetSettings from "./PresetSettings"

const BuySellWidget = () => {
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")

  return (
    <div className="bg-card col-span-4 flex flex-col rounded-md border">
      <div className="p-2">
        <TabSwitchV2
          role="buy-sell-tab-primary"
          activeTab={tradeType}
          onChange={(value) => setTradeType(value)}
          className="bg-card border-none"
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

export default BuySellWidget
