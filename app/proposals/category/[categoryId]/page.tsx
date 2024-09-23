'use client'

import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { File } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useParams, useRouter } from 'next/navigation'

import { useAddVoteMutation, useDeleteVoteMutation } from '../../hooks'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../../components/ui/Select'
import { Layout, SkeletonThread, Thread } from '../../components'

import { cn } from '../../../../utils'
import { useSettingsStore } from '../../../../stores'
import { queryKeys } from '../../constants/queryKeys'
import { apiBaseUrl } from '../../../../hooks/useCurrenciesApi'
import { categoryPathLabelMap, categoryURLPathMap, statusLabel } from '../../utils'
import { Proposal, ProposalSorting, ProposalStatus, ProposalCategory } from '../../types'

function ProposalCategoryPage() {
  const [sortingMode, setSortingMode] = useState(ProposalSorting.TOPVOTED)
  const [statusFilter, setStatusFilter] = useState<ProposalStatus | null>(ProposalStatus.PLANNED)

  const router = useRouter()
  const params = useParams() //TODO

  const proposalCategory =
    Object.keys(categoryURLPathMap).find(
      (key) => categoryURLPathMap[key as ProposalCategory] === params.categoryId
    ) || ''

  const connectedWallet = useSettingsStore((s) => s.wallet)

  const walletQueryString = connectedWallet
    ? `wallet_address=${connectedWallet.address}&chain=${connectedWallet.address}`
    : ''

  const queryKey = queryKeys.filteredProposals(sortingMode, statusFilter || '', proposalCategory)

  const { mutate: addVoteMutation, isPending: isAddLoading } = useAddVoteMutation()
  const { mutate: deleteVoteMutation, isPending: isDeleteLoading } = useDeleteVoteMutation()

  const { data, isLoading } = useQuery<Proposal[]>({
    queryKey,
    queryFn: async () =>
      fetch(
        proposalCategory
          ? `${apiBaseUrl}/proposals?sort_type=${sortingMode}&proposal_category=${proposalCategory}&limit=9999&${walletQueryString}${
              statusFilter ? `&proposal_status=${statusFilter}` : ''
            }`
          : ''
      ).then((res) => {
        if (!res.ok) {
          throw new Error()
        }

        return res.json()
      }),
  })

  useEffect(() => {
    if (!Object.values(categoryURLPathMap).includes(params.categoryId as string)) {
      router.push('/proposals')
    }
  }, [params.categoryId, router])

  const handleVoteClick = async (id: string, hasVoted: boolean) => {
    if (!connectedWallet) {
      toast('You need to connect a wallet to vote on proposals')
      return
    }

    if (hasVoted) {
      deleteVoteMutation({ proposalId: id, queryKey })
    } else {
      addVoteMutation({ proposalId: id, queryKey })
    }
  }

  type Props = {
    active: boolean
  } & React.ButtonHTMLAttributes<HTMLButtonElement>
  //TODO: DUPLICATED
  const TabButton = ({ active, children, ...props }: Props) => {
    return (
      <button
        {...props}
        className={cn(
          'rounded-full border border-background-surface1 px-4 py-2',
          active
            ? 'bg-background-surface1 text-white'
            : 'bg-background-surface text-text-secondary hover:bg-[#34384E]'
        )}
      >
        {children}
      </button>
    )
  }

  return (
    <Layout title={categoryPathLabelMap[params.categoryId as string]}>
      {/* 
      <TabButton
        activeTab={statusFilter}
        onChange={() => setStatusFilter()}
        color="bg-secondary-light"
        tabs={[
          { label: ' All', value: null },
          { label: statusLabel.PLANNED, value: ProposalStatus.PLANNED },
          { label: statusLabel.IN_PROGRESS, value: ProposalStatus.IN_PROGRESS },
          { label: statusLabel.DONE, value: ProposalStatus.DONE },
        ]}
      /> */}

      <div className="my-8 mr-4 flex justify-between">
        <div className="flex items-center gap-3">
          {Object.keys(statusLabel).map((tab, index) => (
            <TabButton
              key={index}
              active={statusFilter === tab}
              onClick={() => setStatusFilter(tab as ProposalStatus)}
            >
              {tab}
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
        {isLoading ? (
          <>
            <SkeletonThread />
            <SkeletonThread />
            <SkeletonThread />
          </>
        ) : (
          <>
            {(!data || data.length === 0) && (
              <div className="flex h-full w-full flex-1 flex-col items-center justify-center rounded-[20px] bg-background-surface">
                <File className="mb-4 h-8 w-8 stroke-secondary" />
                <p className="max-w-[170px] text-center text-lg font-medium text-text-secondary">
                  There are no Proposals Available
                </p>
              </div>
            )}
          </>
        )}

        {data?.map((entry) => (
          <Thread
            key={entry.id}
            data={entry}
            onThreadClick={() => router.push(`/proposals/${entry.id}`)}
            onVote={() => handleVoteClick(entry.id, entry.stats.has_voted)}
            isLoading={isDeleteLoading || isAddLoading}
          />
        ))}
      </div>
    </Layout>
  )
}

export default ProposalCategoryPage
