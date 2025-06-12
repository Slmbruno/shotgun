import React from "react"
import { useParams, useRouter } from "next/navigation"

import { Image, TabSwitch } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

const ProtocolToggle = ({ availableProtocols }: { availableProtocols: ProtocolKeys[] }) => {
  const { address, protocol } = useParams<{ address: string; protocol: ProtocolKeys }>()

  const router = useRouter()

  if (availableProtocols.length === 0) {
    return (
      <Badge className="bg-muted text-foreground! h-9!">
        <Image className="size-4 shrink-0 rounded-full" src={PROTOCOLS[protocol].image} />
        {protocol}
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
      activeTab={protocol}
      onChange={(protocol) => {
        router.push(`/perps/${address}/${protocol}`)
      }}
      buttonClassName="flex-1"
      tabs={[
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
