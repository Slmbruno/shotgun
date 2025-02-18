"use client"

import React from "react"
import { ArrowBigLeftDash } from "lucide-react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"

import { useCurrencyFormatter } from "~/hooks"

import CopyTradeActionsCell from "~/app/(traders)/perps/_components/CopiersTable/CopyTradeActionsCell"
import CopyTradeForm from "~/app/(traders)/perps/[address]/_components/CopyTradeForm"
import Identicon from "~/components/Identicon"
import MainTab from "~/components/MainTab"
import CopyButton from "~/components/ui/CopyButton"
import { Sheet, SheetContent, SheetTitle } from "~/components/ui/Sheet"

import { formatAddress } from "@shotgun/utils/format"

import ActivityTable from "./ActivityTable"
import CopyTradeFailedTable from "./CopyTradeFailedTable"

const tabs = ["activity", "copy trade failed", "Settings"] as const

interface Props {
  isOpen: boolean
  onClose: () => void
  address: string
  defaultTab?: (typeof tabs)[number]
}

const CopierSheet = ({ isOpen, onClose, address, defaultTab = "activity" }: Props) => {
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
        <SheetTitle>Copy Trade Details</SheetTitle>

        <div className="flex size-full flex-col">
          <div className="px-6 pb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-5">
                <div className="flex items-center gap-2 p-2">
                  <Identicon string={address} size={32} />

                  <div className="flex flex-col truncate">
                    <p className="truncate">{formatAddress(address)}</p>
                    <div className="flex items-center gap-1">
                      <p className="text-xs text-[#A1A1AA]">{formatAddress(address)}</p>
                      <CopyButton text={address} size={12} />
                    </div>
                  </div>
                </div>

                <ArrowBigLeftDash size={16} className="stroke-muted-foreground" />

                <div className="">
                  <div className="flex items-center gap-1">
                    <Identicon string={address} size={16} />
                    <p className="truncate">{formatAddress(address)}</p>
                  </div>

                  <p className="text-muted-foreground">Wallet CopyTrading</p>
                </div>
              </div>

              <div>
                <CopyTradeActionsCell edit={false} address={address} />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-4 gap-2 rounded-xl">
              <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                <p className="text-text-muted">Realized Profit</p>
                <p className="text-text-secondary">{formatCurrency(5239)}</p>
              </div>
              <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                <p className="text-text-muted">Unrealized Profit</p>
                <p className="text-text-secondary">{formatCurrency(5239)}</p>
              </div>
              <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                <p className="text-text-muted">Transactions</p>
                <p className="text-text-secondary">{10 / 20}</p>
              </div>
              <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                <p className="text-text-muted">Age</p>
                <p className="text-text-secondary">1h</p>
              </div>
            </div>
          </div>

          <div className="flex-1">
            <MainTab
              role="copy-trade-sheet-tab"
              className="my-4"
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
              <CopyTradeForm showAddress={false} />
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default CopierSheet
