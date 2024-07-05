import React, { useMemo } from 'react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'

import { useAddVoteMutation, useDeleteVoteMutation } from '../hooks'

import ThreadSummary from './ThreadSummary'

import { statusColor } from '../utils'
import { Skeleton } from '../../../components/ui'
import { queryKeys } from '../constants/queryKeys'
import { useSettingsStore } from '../../../stores'
import { Proposal, ProposalStatus } from '../types'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

const SkeletonSummaryThread = () => (
  <div className="flex h-20 !rounded-2xl bg-background-surface1 p-4">
    <Skeleton className="h-full w-10 rounded-lg" />
    <div className="mr-4 flex h-full flex-1 flex-col justify-between gap-1">
      <Skeleton className="mx-4 w-full" />
      <Skeleton className="mx-4 w-full" />
    </div>
  </div>
)

interface Props {
  status: ProposalStatus
  title: string
  filter: string | null
}

const StatusList = ({ filter, status, title }: Props) => {
  const connectedWallet = useSettingsStore((s) => s.wallet)

  const router = useRouter()

  const walletQueryString = connectedWallet
    ? `wallet_address=${connectedWallet.address}&chain=${connectedWallet.chain}`
    : ''

  const url = `${apiBaseUrl}/v1/proposals?sort_type=date&proposal_status=${status}&limit=9999&${walletQueryString}`

  const queryKey = queryKeys.proposalsByStatus(status)

  const { data, isLoading } = useQuery<Proposal[]>({
    queryKey,
    queryFn: () =>
      fetch(url).then((res) => {
        if (!res.ok) {
          throw new Error('There was an error fetching proposals')
        }

        return res.json()
      }),
  })

  const { mutate: addVoteMutation, isPending: isAddLoading } = useAddVoteMutation()
  const { mutate: deleteVoteMutation, isPending: isDeleteLoading } = useDeleteVoteMutation()

  const filteredData = useMemo(() => {
    return (
      data?.filter((proposal) => {
        if (!filter) return true

        return proposal.title.toLowerCase().includes(filter.toLowerCase())
      }) || []
    )
  }, [data, filter])

  const handleVoteClick = async (id: string, hasVoted: boolean) => {
    if (!connectedWallet) {
      toast('You need to connect a wallet to vote on proposals')
      return
    }

    if (hasVoted) {
      deleteVoteMutation({ proposalId: id, queryKey: queryKey })
    } else {
      addVoteMutation({ proposalId: id, queryKey: queryKey })
    }
  }
  return (
    <div className="flex h-[630px] flex-1 flex-col gap-4 rounded-[20px] border-border bg-background-surface px-0 py-4 shadow-[0_1px_3px_1px_rgb(17,20,34,15%),0_1px_2px_rgba(17,20,34,0.3)]">
      <div className="flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full" style={{ background: statusColor[status] }} />
          <p className="text-base font-medium">{title}</p>
        </div>
        <p className="text-base text-text-secondary">
          {filteredData?.length || <Skeleton className="w-4" />}
        </p>
      </div>

      <div className="mx-4 h-px bg-border-secondary" />

      <div className="custom-scrollbar justify-center-center mr-[6px] flex h-full flex-col gap-3 overflow-y-scroll pl-4 pr-[6px]">
        {isLoading ? (
          <>
            <SkeletonSummaryThread />
            <SkeletonSummaryThread />
            <SkeletonSummaryThread />
            <SkeletonSummaryThread />
            <SkeletonSummaryThread />
            <SkeletonSummaryThread />
          </>
        ) : (
          <>
            {filteredData?.length !== 0 ? (
              <>
                {filteredData.map((entry, index) => (
                  <ThreadSummary
                    key={index}
                    proposal={entry}
                    isLoading={isAddLoading || isDeleteLoading}
                    onThreadClick={() => router.push(`/proposals/p/${entry.id}`)}
                    onVote={() => handleVoteClick(entry.id, entry.stats.has_voted)}
                    isAdmin={false}
                  />
                ))}
              </>
            ) : (
              <p className="flex h-full w-full items-center justify-center rounded-2xl p-4 text-center text-base text-text-muted">{`There are no Proposals "${title}"`}</p>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default StatusList
