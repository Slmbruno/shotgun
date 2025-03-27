import React, { useMemo } from "react"
import { useParams } from "next/navigation"

import usePerpTraderParams from "../../perps/[address]/_hooks/usePerpTraderParams"
import { useTierStatsQuery } from "@shotgun/hooks/perps"

import { TabSwitch } from "~/components/ui"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Tier } from "@shotgun/types"

import { perpsApiBaseUrl } from "~/constants"
import { envEnabledProtocols } from "~/constants/protocols"

const ProtocolToggle = () => {
  const { address } = useParams<{ address: string }>()

  const [{ protocol }, setParams] = usePerpTraderParams()

  const perpsStatsQuery = useTierStatsQuery(perpsApiBaseUrl, {
    address,
    protocol: null,
    tier: Tier.ALL_TIME,
  })

  const availableProtocols = useMemo(
    () => envEnabledProtocols.filter((entry) => perpsStatsQuery.data?.protocols.includes(entry)),
    [perpsStatsQuery.data?.protocols]
  )

  if (availableProtocols.length === 1) {
    return null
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
