import React from "react"
import { Globe } from "lucide-react"

import usePerpTraderParams from "../../perps/[address]/_hooks/usePerpTraderParams"

import { Image, TabSwitch } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

const ProtocolToggle = ({ availableProtocols }: { availableProtocols: ProtocolKeys[] }) => {
  const [{ protocol }, setParams] = usePerpTraderParams()

  if (availableProtocols.length === 0) {
    return (
      <Badge className="bg-muted text-foreground! h-9!">
        <Image
          className="size-4 shrink-0 rounded-full"
          src={PROTOCOLS[ProtocolKeys.HYPERLIQUID].image}
        />
        {PROTOCOLS[ProtocolKeys.HYPERLIQUID].name}
      </Badge>
    )
  }

  if (availableProtocols.length === 1 && availableProtocols[0]) {
    return (
      <Badge className="bg-muted text-foreground! h-9!">
        <Image
          className="size-4 shrink-0 rounded-full"
          src={PROTOCOLS[availableProtocols[0]].image}
        />
        {PROTOCOLS[availableProtocols[0]].name}
      </Badge>
    )
  }

  return (
    <TabSwitch
      activeTab={protocol ?? "All"}
      onChange={async (protocol) =>
        await setParams({ protocol: protocol === "All" ? null : protocol })
      }
      buttonClassName="flex-1"
      tabs={[
        { label: "All", value: "All", Icon: Globe },
        ...availableProtocols.map((tab) => ({
          label: PROTOCOLS[tab].name,
          value: tab,
          image: PROTOCOLS[tab].image,
        })),
      ]}
    />
  )
}

export default ProtocolToggle
