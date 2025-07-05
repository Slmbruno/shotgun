import { useState } from "react"

import { Separator } from "~/components/ui"

import { TokenInfo } from "@shotgun/types/trending"

import TabSwitchV2 from "../TabSwitchV2"
import BuySellForm from "./BuySellForm"
import PresetSettings from "./PresetSettings"

const BuySellWidget = ({ token }: { token?: TokenInfo }) => {
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")

  return (
    <div className="bg-card border-border col-span-4 flex flex-col rounded-md border">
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

      <BuySellForm token={token} initialTradeType={tradeType} />

      <Separator />

      <PresetSettings tradeType={tradeType} />
    </div>
  )
}

export default BuySellWidget
