import React from "react"
import { useParams, useRouter } from "next/navigation"

import { useSearchByTraderWalletProtocolQuery } from "@shotgun/hooks/perps"

import { Image, TabSwitch } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { apiBaseUrl } from "~/constants"

const ProtocolToggle = () => {
  const { address, protocol } = useParams<{ address: string; protocol: PerpsProtocolKeys }>()

  const { data: availableProtocols } = useSearchByTraderWalletProtocolQuery(apiBaseUrl, { address })

  const router = useRouter()

  if (!availableProtocols || availableProtocols.length === 0) return null

  if (availableProtocols.length === 0) {
    return (
      <Badge className="bg-muted text-foreground! h-9!">
        <Image className="size-4 shrink-0 rounded-full" src={PERPS_PROTOCOLS[protocol].image} />
        {protocol}
      </Badge>
    )
  }

  if (availableProtocols.length === 1 && availableProtocols[0]) {
    return (
      <Badge className="bg-muted text-foreground! h-9!">
        <Image
          className="size-4 shrink-0 rounded-full"
          src={PERPS_PROTOCOLS[availableProtocols[0].protocol].image}
        />
        {PERPS_PROTOCOLS[availableProtocols[0].protocol].name}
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
          label: PERPS_PROTOCOLS[tab.protocol].name,
          value: tab.protocol,
          image: PERPS_PROTOCOLS[tab.protocol].image,
        })),
      ]}
    />
  )
}

export default ProtocolToggle
