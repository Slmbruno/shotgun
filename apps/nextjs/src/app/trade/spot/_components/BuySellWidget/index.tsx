import { useState } from "react"

import { TokenInfo } from "node_modules/@shotgun/hooks/src/trade/useGetTokenInfo"

import { Separator } from "~/components/ui"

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

      <BuySellForm token={token} tradeType={tradeType} />

      <Separator />

      <PresetSettings tradeType={tradeType} />
    </div>
  )
}

export default BuySellWidget
