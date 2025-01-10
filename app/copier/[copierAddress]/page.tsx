"use client"

import React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Edit, Edit2, Pause, X } from "lucide-react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"

import { useCurrencyFormatter } from "~/hooks"

import ActivityTable from "./_components/ActivityTable"
import CopyTradeFailedTable from "./_components/CopyTradeFailedTable"
import MainTab from "~/app/traders/components/MainTab"
import Identicon from "~/components/Identicon"
import { Button } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

const tabs = ["activity", "copy trade failed", "filter list"] as const

const CopierPage = () => {
  const { copierAddress } = useParams<{ copierAddress: string }>()

  const { formatCurrency } = useCurrencyFormatter()

  const [{ activeTab }, setParams] = useQueryStates({
    activeTab: parseAsStringLiteral(tabs).withDefault("activity"),
  })

  return (
    <div className="mx-auto flex size-full max-w-container flex-col p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/traders?activeTab=copiers"
            className="flex cursor-pointer items-center gap-3 text-[#777E8C] hover:text-white"
          >
            <ArrowLeft className="size-5" />
          </Link>

          <Identicon string={copierAddress} size={48} />
          <div>
            <div className="flex items-center gap-2">
              <p className="text-base">Demon</p>
              <Edit2 size={16} />
            </div>
            <div className="flex items-center gap-2">
              <p className="text-text-secondary">{copierAddress}</p>
              <CopyButton size={16} text={copierAddress} />
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button variant="outline" className="w-32 gap-2" size="sm">
            <Pause size={16} />
            Pause
          </Button>
          <Button variant="outline" className="w-32 gap-2" size="sm">
            <Edit size={16} />
            Edit
          </Button>
          <Button variant="outline" className="w-32 gap-2" size="sm">
            <X size={16} />
            Stop
          </Button>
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
        activeTab={activeTab}
        className="w-fit p-4"
        onChange={(val) => setParams({ activeTab: val })}
        tabs={[
          { label: "Acitvity", value: "activity" },
          { label: "Copy Trade Failed (1)", value: "copy trade failed" },
          { label: "Filter List", value: "filter list" },
        ]}
      />

      {activeTab === "activity" ? (
        <ActivityTable />
      ) : activeTab === "copy trade failed" ? (
        <CopyTradeFailedTable />
      ) : (
        <></>
      )}
    </div>
  )
}

export default CopierPage
