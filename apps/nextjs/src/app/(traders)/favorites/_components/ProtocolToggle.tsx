import React, { useMemo } from "react"
import { useParams } from "next/navigation"

import usePerpTraderParams from "../../perps/[address]/_hooks/usePerpTraderParams"
import { useTierStatsQuery } from "@shotgun/hooks/perps"

import { Image } from "~/components/ui"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Tier } from "@shotgun/types"
import { cn } from "@shotgun/utils"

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

  return (
    <div className="relative flex items-center">
      {availableProtocols.map((entry, index) => (
        <button
          key={index}
          className="size-6 cursor-pointer disabled:pointer-events-none"
          name="size-6 cursor-pointer disabled:pointer-events-none"
          disabled={availableProtocols.length === 1}
          onClick={async () => {
            if (protocol !== entry) {
              await setParams({ protocol: entry })

              return
            }

            await setParams({ protocol: null })
          }}
        >
          <Image
            key={index}
            alt="icon"
            width={28}
            height={28}
            src={PROTOCOLS[entry].image}
            className={cn(
              "size-6 shrink-0 rounded-full bg-black transition-all hover:scale-110",
              protocol === entry ? "border-primary" : "border-border",
              { "-ml-2": index > 0 }
            )}
          />
        </button>
      ))}
    </div>
  )
}

export default ProtocolToggle
