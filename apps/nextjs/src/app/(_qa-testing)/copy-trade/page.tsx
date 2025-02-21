"use client"

import { useEffect, useState } from "react"
import Head from "next/head"
import { Pause, Play } from "lucide-react"
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"
import { toast } from "sonner"

import MainTab from "../../../components/MainTab"
import CopyTradeSheet from "../../(traders)/perps/[address]/_components/CopyTradeSheet"
import CopiersTable from "./_components/CopiersTable"
import PerpsActivityTable from "./_components/PerpsActivityTable"
import TraderActivityTable from "~/app/(traders)/spot/[address]/_components/TraderActivityTable"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Button } from "~/components/ui"
import { TableWrapper } from "~/components/ui/Table"

import { ProtocolKeys } from "@shotgun/types/protocols"
import { useAccountStore } from "@shotgun/zustand"

const tabs = ["copy-trade", "perps-activity", "spot-activity"] as const

const CopyTradingPage = () => {
  const [isPaused, setIsPaused] = useState(false)

  const [{ activeTab }, setParams] = useQueryStates({
    listIdx: parseAsInteger,
    activeTab: parseAsStringLiteral(tabs).withDefault("copy-trade"),
    openOrders: parseAsBoolean.withDefault(false),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault([]),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
  })

  const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  useEffect(() => {
    cleanupLastSeen()
  }, [cleanupLastSeen])

  return (
    <div className="flex size-full flex-col gap-3 px-6 pb-6 pt-2">
      <Head>
        <title>Copy Trade</title>
      </Head>

      <div className="flex items-center justify-between">
        <MainTab
          activeTab={activeTab}
          className="ml-4 w-fit"
          onChange={(val) => setParams({ activeTab: val })}
          tabs={[
            { label: "CopyTrade", value: "copy-trade" },
            { label: "Perps Activity", value: "perps-activity" },
            { label: "Spot Activity", value: "spot-activity" },
          ]}
        />

        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="gap-2"
              onClick={() => {
                toast.success(isPaused ? "Copy Trade Running Smoothly" : "Paused Successfully")
                setIsPaused(!isPaused)
              }}
            >
              {isPaused ? (
                <>
                  <Play size={16} className="stroke-green-200" />
                  <p className="text-green-200">Restart All</p>
                </>
              ) : (
                <>
                  <Pause size={16} className="stroke-muted-foreground" />
                  Pause All
                </>
              )}
            </Button>

            <CopyTradeSheet>
              <Button size="sm" variant="outline" className="border-primary/50 text-primary">
                Create Copy Trade
              </Button>
            </CopyTradeSheet>

            <Button size="sm" variant="outline" className="border-primary/50 text-primary">
              Create Vault
            </Button>
          </div>
        </FeatureEnabled>
      </div>

      <div className="flex min-h-0 flex-1 gap-2">
        {activeTab === "copy-trade" ? (
          <CopiersTable />
        ) : activeTab === "perps-activity" ? (
          <TableWrapper>
            <PerpsActivityTable />
          </TableWrapper>
        ) : (
          <TraderActivityTable trader />
        )}
      </div>
    </div>
  )
}

export default CopyTradingPage
