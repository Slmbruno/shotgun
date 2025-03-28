import React from "react"

import usePerpTraderParams from "../../perps/[address]/_hooks/usePerpTraderParams"

import { Image, TabSwitch } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

const ProtocolToggle = ({ availableProtocols }: { availableProtocols: ProtocolKeys[] }) => {
  const [{ protocol }, setParams] = usePerpTraderParams()

  if (availableProtocols.length === 1 && availableProtocols[0]) {
    return (
      <Badge className="flex items-center gap-2 bg-white/5 py-2">
        <Image className="size-3" src={PROTOCOLS[availableProtocols[0]].image}></Image>
        {PROTOCOLS[availableProtocols[0]].name}
      </Badge>
    )
  }

  return (
    <div className="flex items-center">
      <TabSwitch
        activeTab={protocol ?? "All"}
        onChange={async (protocol) =>
          await setParams({ protocol: protocol === "All" ? null : protocol })
        }
        buttonClassName="w-24"
        tabs={[
          { label: "All", value: "All" },
          ...availableProtocols.map((tab) => ({ label: PROTOCOLS[tab].name, value: tab })),
        ]}
      />
    </div>
  )
}

export default ProtocolToggle
