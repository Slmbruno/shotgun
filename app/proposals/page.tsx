"use client"

import React, { useState } from "react"
import Head from "next/head"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { Search } from "lucide-react"

import { useProposalsGlobalStatsQuery } from "./hooks"

import { Input, Skeleton } from "../../components/ui"
import { Layout, StatusList } from "./components"

import { queryKeys } from "./constants/queryKeys"
import { ProposalCategory, ProposalsGlobalStats, ProposalStatus } from "./types"
import { categoryURLPathMap, statusLabel } from "./utils"

interface CategoryLabel {
  id: ProposalCategory
  label: string
}

const categories: CategoryLabel[] = [
  { id: ProposalCategory.PROTOCOL, label: "Protocol Requests" },
  { id: ProposalCategory.TOKEN, label: "Token Requests" },
  { id: ProposalCategory.CHAIN, label: "Chain Requests" },
  { id: ProposalCategory.FEATURE, label: "Features" },
  { id: ProposalCategory.BUG_FIX, label: "Reported Bugs" },
  { id: ProposalCategory.MY_PROPOSALS, label: "My Proposals" },
]

const CategoryCard = ({
  data,
  isLoading,
  onClick,
  category,
}: {
  data?: ProposalsGlobalStats
  category: CategoryLabel
  isLoading: boolean
  onClick: () => void
}) => (
  <div
    className="cursor-pointer rounded-xl border border-background-surface1 bg-gradient-to-r from-[rgba(255,255,255,0.04)] to-[rgba(255,255,255,0.1)] p-3 hover:bg-hover-surface1 sm:p-4"
    onClick={onClick}
  >
    <div className="flex flex-1 items-center justify-between">
      <p className="text-base font-medium">{category.label}</p>
      <div className="text-base text-text-secondary">
        {isLoading ? <Skeleton className="w-4" /> : data?.category[category.id]}
      </div>
    </div>
  </div>
)

const Proposals = () => {
  const [inputValue, setInputValue] = useState<string | null>(null)

  const router = useRouter()
  const queryClient = useQueryClient()

  const { data, isLoading } = useProposalsGlobalStatsQuery()

  const handleSubmitDone = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.proposalGlobalStats })
    queryClient.invalidateQueries({ queryKey: queryKeys.proposals })
  }

  return (
    <>
      <Head>
        <title>Proposals</title>
      </Head>

      <Layout title="Proposals" isRoot onSubmitSuccess={handleSubmitDone}>
        <section className="mb-10">
          <h2 className="mb-4 text-base font-semibold text-text-secondary">Categories</h2>

          <div className="grid grid-cols-1 items-start gap-4 min-[600px]:grid-cols-2 sm:gap-6 xl:grid-cols-3">
            {categories.map((entry) => (
              <CategoryCard
                key={entry.id}
                data={data}
                isLoading={isLoading}
                category={entry}
                onClick={() => router.push(`/proposals/category/${categoryURLPathMap[entry.id]}`)}
              />
            ))}
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-text-secondary">Status</h2>

            <Input
              prefix={<Search className="size-4 stroke-text-secondary" />}
              placeholder="Seach for a proposal"
              value={inputValue || ""}
              onChange={(e: React.FormEvent<HTMLInputElement>) =>
                setInputValue(e.currentTarget.value.trim())
              }
            />
          </div>

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
            <StatusList
              status={ProposalStatus.PLANNED}
              title={statusLabel.PLANNED}
              filter={inputValue}
            />
            <StatusList
              status={ProposalStatus.IN_PROGRESS}
              title={statusLabel.IN_PROGRESS}
              filter={inputValue}
            />
            <StatusList status={ProposalStatus.DONE} title={statusLabel.DONE} filter={inputValue} />
          </div>
        </section>
      </Layout>
    </>
  )
}

export default Proposals
