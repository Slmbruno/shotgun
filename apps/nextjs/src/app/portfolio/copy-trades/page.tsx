"use client"

import { useState } from "react"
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
import CopiersTable from "./_components/CopiersTable"
import PerpsActivityTable from "./_components/PerpsActivityTable"
import CopyTradeSheet from "~/app/(traders)/perps/[address]/[protocol]/_components/CopyTradeSheet"
import TraderActivityTable from "~/app/(traders)/spot/[address]/_components/TraderActivityTable"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Button } from "~/components/ui"
import { TableWrapper } from "~/components/ui/Table"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"

const tabs = ["copy-trade", "perps-activity", "spot-activity"] as const

const CopyTradingPage = () => {
  const [isPaused, setIsPaused] = useState(false)

  const [{ activeTab }, setParams] = useQueryStates({
    listIdx: parseAsInteger,
    activeTab: parseAsStringLiteral(tabs).withDefault("copy-trade"),
    openOrders: parseAsBoolean.withDefault(false),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(PerpsProtocolKeys))).withDefault([]),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
  })

  return (
    <div className="flex size-full flex-col gap-3 lg:px-6 lg:pt-2 lg:pb-6">
      <Head>
        <title>Copy Trade</title>
      </Head>

      <div className="flex w-full flex-col-reverse justify-between lg:flex-row lg:items-center">
        <MainTab
          activeTab={activeTab}
          className="border-border border-b lg:ml-4 lg:w-fit"
          onChange={(val) => setParams({ activeTab: val })}
          tabs={[
            { label: "CopyTrade", value: "copy-trade" },
            { label: "Perps Activity", value: "perps-activity" },
            { label: "Spot Activity", value: "spot-activity" },
          ]}
        />

        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="flex flex-col-reverse items-center gap-2 p-4 lg:flex-row lg:p-0">
            <Button
              size="sm"
              variant="outline"
              className="w-full gap-2"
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

            <div className="flex w-full gap-2">
              <CopyTradeSheet>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-primary/50 text-primary w-full"
                >
                  Create Copy Trade
                </Button>
              </CopyTradeSheet>
              <Button size="sm" variant="outline" className="border-primary/50 text-primary w-full">
                Create Vault
              </Button>
            </div>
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
