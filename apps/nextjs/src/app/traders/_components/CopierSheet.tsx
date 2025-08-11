"use client"

import React from "react"
import { ArrowBigLeftDash } from "lucide-react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"

import CopyTradeForm from "../perps/[address]/[protocol]/_components/CopyTradeForm"
import CopyTradeActionsCell from "~/app/portfolio/_components/CopyTrading/CopiersTable/CopyTradeActionsCell"
import TraderActivityTable from "~/app/traders/spot/[address]/_components/TraderActivityTable"
import Identicon from "~/components/Identicon"
import MainTab from "~/components/MainTab"
import { Cell } from "~/components/tableCells"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"
import { Sheet, SheetContent, SheetTitle } from "~/components/ui/Sheet"

import { TraderType } from "@shotgun/types"
import { formatAddress } from "@shotgun/utils/format"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import CopyTradeFailedTable from "./CopyTradeFailedTable"

const tabs = ["activity", "copy trade failed", "Settings"] as const

interface Props {
  isOpen: boolean
  onClose: () => void
  address: string
  type: TraderType
  defaultTab?: (typeof tabs)[number]
}

const CopierSheet = ({ isOpen, onClose, address, type, defaultTab = "activity" }: Props) => {
  const [{ copyTradeTab }, setParams] = useQueryStates({
    copyTradeTab: parseAsStringLiteral(tabs).withDefault(defaultTab),
  })

  const isDesktop = useIsDesktop()

  return (
    <Sheet
      open={isOpen}
      onOpenChange={async () => {
        onClose()
        await setParams({ copyTradeTab: null })
      }}
    >
      <SheetContent className="w-full lg:w-3/4">
        <SheetTitle>Copy Trade Details</SheetTitle>

        <div className="flex size-full flex-col">
          {isDesktop ? (
            <div className="px-6 pb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <div className="flex items-center gap-2 p-2">
                    <Identicon string={address} size={32} />

                    <div className="flex flex-col truncate">
                      <p className="truncate">{formatAddress(address)}</p>
                      <div className="flex items-center gap-1">
                        <p className="text-foreground-tertiary text-xs">{formatAddress(address)}</p>
                        <CopyButton text={address} size={12} />
                      </div>
                    </div>
                  </div>

                  <ArrowBigLeftDash size={16} className="stroke-foreground-tertiary" />

                  <div className="">
                    <div className="flex items-center gap-1">
                      <Identicon string={address} size={16} />
                      <p className="truncate">{formatAddress(address)}</p>
                    </div>

                    <p className="text-foreground-tertiary">Wallet CopyTrading</p>
                  </div>
                </div>

                <Badge
                  className={
                    type === TraderType.PERPS
                      ? "bg-[#AB99DE14] text-[#AB99DE]"
                      : "bg-[#E9998614] text-[#E99986]"
                  }
                >
                  {type}
                </Badge>

                <div>
                  <CopyTradeActionsCell />
                </div>
              </div>

              <div className="mt-8 grid grid-cols-4 gap-2 rounded-xl">
                <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                  <p className="text-foreground-tertiary">Realized Profit</p>
                  <Cell value={5239} />
                </div>
                <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                  <p className="text-foreground-tertiary">Unrealized Profit</p>
                  <Cell value={5239} />
                </div>
                <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                  <p className="text-foreground-tertiary">Transactions</p>
                  <p className="text-foreground-tertiary">
                    <span className="text-green-300">10</span> /{" "}
                    <span className="text-red-300">20</span>
                  </p>
                </div>
                <div className="flex-1 rounded-md bg-white/[0.02] p-5 text-center">
                  <p className="text-foreground-tertiary">Age</p>
                  <p>1h</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5 px-4">
              <div className="flex items-center justify-between">
                <Badge
                  className={
                    type === TraderType.PERPS
                      ? "bg-[#AB99DE14] text-[#AB99DE]"
                      : "bg-[#E9998614] text-[#E99986]"
                  }
                >
                  {type}
                </Badge>

                <div>
                  <CopyTradeActionsCell />
                </div>
              </div>

              <div className="flex items-center justify-between">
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

                <ArrowBigLeftDash size={16} className="stroke-foreground-tertiary" />

                <div className="">
                  <div className="flex items-center gap-1">
                    <Identicon string={address} size={16} />
                    <p className="truncate">{formatAddress(address)}</p>
                  </div>

                  <p className="text-foreground-tertiary">Wallet CopyTrading</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 rounded-xl">
                <div className="flex-1 rounded-md bg-white/[0.02] p-3 text-center">
                  <p className="text-foreground-tertiary">Rea. Profit</p>
                  <Cell value={5239} />
                </div>
                <div className="flex-1 rounded-md bg-white/[0.02] p-3 text-center">
                  <p className="text-foreground-tertiary">Unr. Profit</p>
                  <Cell value={5239} />
                </div>
                <div className="flex-1 rounded-md bg-white/[0.02] p-3 text-center">
                  <p className="text-foreground-tertiary">Txs</p>
                  <p className="text-foreground-tertiary">
                    <span className="text-positive">10</span> /{" "}
                    <span className="text-destructive">20</span>
                  </p>
                </div>
                <div className="flex-1 rounded-md bg-white/[0.02] p-3 text-center">
                  <p className="text-foreground-tertiary">Age</p>
                  <p>1h</p>
                </div>
              </div>
            </div>
          )}

          <div className="min-h-0 flex-1">
            <MainTab
              role="copy-trade-sheet-tab"
              className="my-4 border-b border-white/10"
              activeTab={copyTradeTab}
              onChange={(val) => setParams({ copyTradeTab: val })}
              tabs={[
                { label: "Acitvity", value: "activity" },
                { label: "Copy Trade Failed (1)", value: "copy trade failed" },
                { label: "Settings", value: "Settings" },
              ]}
            />

            {copyTradeTab === "activity" ? (
              <TraderActivityTable />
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
