import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/Select'
import ThreadSummary from './ThreadSummary'

import { statusColor } from '../utils'
import { useSettingsStore } from '../../../stores'
import { queryKeys } from '../constants/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import { Proposal, ProposalSorting, ProposalStatus } from '../types'

interface Props {
  status: ProposalStatus
  title: string
  filter: string | null
}

const AdminTable = ({ status, title, filter }: Props) => {
  const [sortingMode, setSortingMode] = useState<ProposalSorting>(ProposalSorting.TOPVOTED)

  const params = useParams()
  const authToken = params.a as string

  const connectedWallet = useSettingsStore((s) => s.wallet)

  const walletQueryString = connectedWallet
    ? `wallet_address=${connectedWallet.address}&chain=${connectedWallet.chain}`
    : ''

  const { data } = useQuery<Proposal[]>({
    //TODO
    queryKey: queryKeys.proposalsAdminSorted(status, sortingMode),
    queryFn: () =>
      fetch(
        `${apiBaseUrl}/v1/proposals?sort_type=${sortingMode}&proposal_status=${status}&limit=9999&${walletQueryString}`
      ).then((res) => res.json()),
  })

  return (
    <div className="flex h-[450px] flex-1 flex-col gap-4 rounded-xl border-border bg-background-surface px-0 py-4 shadow-[0_1px_3px_1px_rgb(17,20,34,15%),0_1px_2px_rgba(17,20,34,0.3)] lg:rounded-[20px]">
      <div className="flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full" style={{ background: statusColor[status] }} />
          <p className="text-base font-medium">{title}</p>
          <p className="text-base text-text-secondary">{data?.length}</p>
        </div>

        <div className="flex justify-end">
          <Select
            defaultValue={sortingMode}
            onValueChange={(val) => setSortingMode(val as ProposalSorting)}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ProposalSorting.TOPVOTED}> Top Voted</SelectItem>
              <SelectItem value={ProposalSorting.RECENT}>Most Recent</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mx-4 h-px bg-border-secondary" />

      {data?.length !== 0 ? (
        <div className="custom-scrollbar mr-1 flex flex-col gap-3 overflow-y-scroll pl-4 pr-1">
          {data
            ?.filter((entry) => {
              if (!filter) return entry

              return entry.title.toLowerCase().includes(filter)
            })
            .map((entry, index) => (
              <ThreadSummary authToken={authToken} proposal={entry} key={index} isAdmin />
            ))}
        </div>
      ) : (
        <p className="flex h-full w-full items-center justify-center rounded-2xl p-4 text-center text-base text-text-muted">{`There are no Proposals "${title}"`}</p>
      )}
    </div>
  )
}

export default AdminTable
