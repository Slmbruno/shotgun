"use client"

import React from "react"
import { Edit2 } from "lucide-react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"

import { useCurrencyFormatter } from "~/hooks"

import CopyTradeActionsCell from "~/app/(traders)/perps/_components/CopiersTable/CopyTradeActionsCell"
import MainTab from "~/app/(traders)/perps/_components/MainTab"
import CopyTradeForm from "~/app/(traders)/perps/[address]/_components/CopyTradeForm"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import CopyButton from "~/components/ui/CopyButton"
import { Sheet, SheetContent, SheetTitle } from "~/components/ui/Sheet"

import ActivityTable from "./ActivityTable"
import CopyTradeFailedTable from "./CopyTradeFailedTable"

const tabs = ["activity", "copy trade failed", "Settings"] as const

interface Props {
  isOpen: boolean
  onClose: () => void
  copierAddress: string
  defaultTab?: (typeof tabs)[number]
}

const CopierSheet = ({ isOpen, onClose, copierAddress, defaultTab = "activity" }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const [{ copyTradeTab }, setParams] = useQueryStates({
    copyTradeTab: parseAsStringLiteral(tabs).withDefault(defaultTab),
  })

  return (
    <Sheet
      open={isOpen}
      onOpenChange={async () => {
        onClose()
        await setParams({ copyTradeTab: null })
      }}
    >
      <SheetContent className="h-[92%] lg:h-full">
        <div className="flex size-full flex-col">
          <SheetTitle>Copy Trade Details</SheetTitle>

          <div className="mx-auto flex size-full max-w-container flex-col p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Identicon string={copierAddress} size={48} />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-base">Demon</p>
                    <button>
                      <Edit2 size={16} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-text-secondary">{copierAddress}</p>
                    <CopyButton size={16} text={copierAddress} />
                  </div>
                </div>
              </div>

              <div>
                <FeatureEnabled featureFlag="QA_TESTING">
                  <CopyTradeActionsCell edit={false} address={copierAddress} />
                </FeatureEnabled>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-5 gap-2 rounded-xl">
              <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                <p className="text-text-muted">Tracking Profit</p>
                <p className="text-text-secondary">{formatCurrency(0)}</p>
              </div>
              <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                <p className="text-text-muted">Realized Profit</p>
                <p className="text-text-secondary">{formatCurrency(0)}</p>
              </div>
              <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                <p className="text-text-muted">Unrealized Profit</p>
                <p className="text-text-secondary">0/0</p>
              </div>
              <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                <p className="text-text-muted">Tracking Txs</p>
                <p className="text-text-secondary">{formatCurrency(0)}</p>
              </div>
              <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                <p className="text-text-muted">Age</p>
                <p className="text-text-secondary">1h ago</p>
              </div>
            </div>

            <MainTab
              className="w-fit p-4"
              role="copy-trade-sheet-switch"
              activeTab={copyTradeTab}
              onChange={(val) => setParams({ copyTradeTab: val })}
              tabs={[
                { label: "Acitvity", value: "activity" },
                { label: "Copy Trade Failed (1)", value: "copy trade failed" },
                { label: "Settings", value: "Settings" },
              ]}
            />

            {copyTradeTab === "activity" ? (
              <ActivityTable />
            ) : copyTradeTab === "copy trade failed" ? (
              <CopyTradeFailedTable />
            ) : (
              <CopyTradeForm />
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default CopierSheet
