import { TokenInfo } from "node_modules/@shotgun/hooks/src/trade/useGetTokenInfo"

import { Separator } from "~/components/ui"

import BuySellForm from "./BuySellForm"
import PresetSettings from "./PresetSettings"

const BuySellWidget = ({ token }: { token?: TokenInfo }) => {
  return (
    <div className="bg-card border-border col-span-4 flex flex-col rounded-md border">
      <BuySellForm token={token} />

      <Separator />

      <PresetSettings />
    </div>
  )
}

export default BuySellWidget
