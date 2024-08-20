import React, { useMemo } from 'react'
import { useRouter } from 'next/navigation'

import { useProposalsQuery } from '../hooks'

import ThreadSummary from './ThreadSummary'

import { statusColor } from '../utils'
import { Skeleton } from '../../../components/ui'
import { useSettingsStore } from '../../../stores'
import { ProposalSorting, ProposalStatus } from '../types'

const SkeletonSummaryThread = () => (
  <div className="flex h-20 rounded-[10px] bg-background-surface p-4">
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
  const router = useRouter()

  const { data, isLoading } = useProposalsQuery({ sortingMode: ProposalSorting.RECENT, status })

  const filteredData = useMemo(() => {
    return (
      data?.filter((proposal) => {
        if (!filter) return true

        return proposal.title.toLowerCase().includes(filter.toLowerCase())
      }) || []
    )
  }, [data, filter])

  return (
    <div className="flex h-[630px] flex-1 flex-col gap-4 rounded-[20px] border border-border-background px-0 py-4 shadow-[0_1px_3px_1px_rgb(17,20,34,15%),0_1px_2px_rgba(17,20,34,0.3)]">
      <div className="flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="size-3 rounded-full" style={{ background: statusColor[status] }} />
          <p className="text-base font-medium">{title}</p>
        </div>

        <p className="text-base text-text-secondary">
          {filteredData?.length || <Skeleton className="w-5" />}
        </p>
      </div>

      <div className="mx-4 h-px bg-border-background" />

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
                    onThreadClick={() => router.push(`/proposals/${entry.id}`)}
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
