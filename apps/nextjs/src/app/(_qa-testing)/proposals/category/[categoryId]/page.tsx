"use client"

import React, { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { File } from "lucide-react"
import { toast } from "sonner"

import { useAddVoteMutation, useDeleteVoteMutation, useFilteredProposalsQuery } from "../../_hooks"

import { Layout, SkeletonThread, Thread } from "../../_components"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../../components/ui/Select"
import { TabButton } from "~/components/ui"

import { useAccountStore } from "@shotgun/zustand"

import { ProposalSorting, ProposalStatus } from "../../types"
import {
  categoryPathLabelMap,
  categoryURLPathMap,
  findCategoryById,
  statusLabel,
} from "../../utils"

function ProposalCategoryPage() {
  const [sortingMode, setSortingMode] = useState(ProposalSorting.TOPVOTED)
  const [statusFilter, setStatusFilter] = useState<ProposalStatus | null>(ProposalStatus.PLANNED)

  const { categoryId } = useParams<{ categoryId: string }>()

  const router = useRouter()

  const category = findCategoryById(categoryId)

  const activeWallet = useAccountStore((s) => s.activeWallets[0])

  const addVoteMutation = useAddVoteMutation()
  const deleteVoteMutation = useDeleteVoteMutation()
  const filteredProposals = useFilteredProposalsQuery({
    limit: 9999,
    category,
    sortBy: sortingMode,
    status: statusFilter,
  })

  useEffect(() => {
    if (!Object.values(categoryURLPathMap).includes(categoryId)) {
      router.push("/proposals")
    }
  }, [categoryId, router])

  const handleVoteClick = (proposalId: string, hasVoted: boolean) => {
    if (!activeWallet) {
      toast.info("Connect a wallet to proceed!")
      return
    }

    if (hasVoted) {
      deleteVoteMutation.mutate({ proposalId, queryKey: ["filteredProposals"] })
    } else {
      addVoteMutation.mutate({ proposalId, queryKey: ["filteredProposals"] })
    }
  }

  return (
    <Layout title={categoryPathLabelMap[categoryId] ?? ""}>
      <div className="my-8 mr-4 flex justify-between">
        <div className="flex items-center gap-3">
          {Object.entries(statusLabel).map(([key, val], index) => (
            <TabButton
              key={index}
              active={statusFilter === (key as ProposalStatus)}
              onClick={() => setStatusFilter(key as ProposalStatus)}
            >
              {val}
            </TabButton>
          ))}
        </div>

        <Select
          defaultValue={sortingMode}
          onValueChange={(val) => setSortingMode(val as ProposalSorting)}
        >
          <SelectTrigger className="lg:w-[130px]">
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ProposalSorting.TOPVOTED}>Top Voted</SelectItem>
            <SelectItem value={ProposalSorting.RECENT}>Most Recent</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex h-full flex-col gap-6">
        {filteredProposals.isLoading ? (
          <>
            <SkeletonThread />
            <SkeletonThread />
            <SkeletonThread />
          </>
        ) : !filteredProposals.data || filteredProposals.data.length === 0 ? (
          <div className="bg-background-surface flex h-full w-full flex-1 flex-col items-center justify-center rounded-[20px]">
            <File className="stroke-secondary mb-4 h-8 w-8" />
            <p className="text-foreground-tertiary max-w-[170px] text-center text-lg font-medium">
              There are no Proposals Available
            </p>
          </div>
        ) : (
          filteredProposals.data.map((entry) => (
            <Thread
              key={entry.id}
              data={entry}
              onThreadClick={() => router.push(`/proposals/${entry.id}`)}
              onVote={() => handleVoteClick(entry.id, entry.stats.has_voted)}
              isLoading={deleteVoteMutation.isPending || addVoteMutation.isPending}
            />
          ))
        )}
      </div>
    </Layout>
  )
}

export default ProposalCategoryPage
