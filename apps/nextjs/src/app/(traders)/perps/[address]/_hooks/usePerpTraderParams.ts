import { useMemo } from "react"
import { usePathname } from "next/navigation"
import {
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { SortDir, Tier } from "@shotgun/types"

import { envEnabledProtocols } from "~/constants/protocols"
import { env } from "~/env"

const usePerpTraderParams = () => {
  const pathname = usePathname()

  const tabs = useMemo(() => {
    const tabs = ["Open Orders", "Order History"]

    if (pathname.includes("my-wallet")) {
      tabs.push("Deposit / Withdrawal", "Transaction History")
    }

    if (env.NEXT_PUBLIC_DEV_ENV === "true") {
      tabs.push("Trader Stats", "Activity Feed", "Related Wallets")
    }

    return tabs
  }, [pathname])

  return useQueryStates({
    protocol: parseAsStringEnum(envEnabledProtocols),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(50),
    sortBy: parseAsString.withDefault("Date"),
    sortDir: parseAsStringEnum(Object.values(SortDir)).withDefault(SortDir.DESC),
    closedTradeId: parseAsString,
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
    tab: parseAsStringLiteral(tabs),
  })
}

export default usePerpTraderParams
