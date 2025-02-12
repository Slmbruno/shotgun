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

import { useIsDesktop } from "~/hooks"

import MainTab from "../../../components/MainTab"
import CopiersTable from "../perps/_components/CopiersTable"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Button } from "~/components/ui"

import { ProtocolKeys } from "@shotgun/types/protocols"
import { useAccountStore } from "@shotgun/zustand"

const tabs = ["perps", "spots"] as const

const CopyTradingPage = () => {
  const [isPaused, setIsPaused] = useState(false)

  const [{ activeTab }, setParams] = useQueryStates({
    listIdx: parseAsInteger,
    activeTab: parseAsStringLiteral(tabs).withDefault("perps"),
    openOrders: parseAsBoolean.withDefault(false),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault([]),
    page: parseAsInteger.withDefault(0),
    pageSize: parseAsInteger.withDefault(20),
  })

  const isDesktop = useIsDesktop()

  const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  useEffect(() => {
    cleanupLastSeen()
  }, [cleanupLastSeen])

  if (isDesktop) {
    return (
      <div className="flex size-full flex-col gap-3 px-6 pb-6 pt-2">
        <Head>
          <title>Futures Traders</title>
        </Head>

        <div className="flex items-center justify-between">
          <MainTab
            activeTab={activeTab}
            className="ml-4 w-fit"
            onChange={(val) => setParams({ activeTab: val })}
            tabs={[
              { label: "Perps", value: "perps" },

              { label: "Spots", value: "spots" },
            ]}
          />

          <FeatureEnabled featureFlag="QA_TESTING">
            <div className="flex items-center gap-2">
              <Button size="sm">Create Vault</Button>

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
                    <Play size={16} className="stroke-primary" />
                    Restart All
                  </>
                ) : (
                  <>
                    <Pause size={16} />
                    Pause All
                  </>
                )}
              </Button>
            </div>
          </FeatureEnabled>
        </div>

        <div className="flex min-h-0 flex-1 gap-2">
          <CopiersTable />
        </div>
      </div>
    )
  }
}

export default CopyTradingPage
