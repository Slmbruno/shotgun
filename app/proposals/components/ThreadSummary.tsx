import React from 'react'
import { useRouter } from 'next/navigation'

import { useUpdateProposalMutation } from '../hooks'

import VotingIndicator from './VotingIndicator'
import { DeleteProposalDialog } from './Modals'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from '../../../components/ui/Select'
import { categoryLabelMap } from '../utils'
import { Proposal, ProposalCategory, ProposalStatus } from '../types'

interface Props {
  proposal: Proposal
  isLoading?: boolean
  isAdmin: boolean
  authToken?: string | string[]
  onThreadClick?: () => void
  onVote?: () => void
}

function ThreadSummary({ proposal, authToken, isLoading, isAdmin, onThreadClick, onVote }: Props) {
  const router = useRouter()

  const { mutate: updateProposal } = useUpdateProposalMutation(proposal.id, authToken)

  // if (isPending) return <Loading page />

  return (
    <div
      onClick={() => isAdmin && router.push(`/proposals/${proposal.id}`)}
      className="flex gap-4 rounded-2xl border border-background-surface1 bg-background-surface p-4 shadow-[0_1px_3px_1px_rgb(17,20,34,15%),0_1px_2px_rgba(17,20,34,0.3)] hover:!bg-hover-surface1"
    >
      <VotingIndicator
        small
        hasVoted={proposal.stats.has_voted}
        totalVotes={proposal.vote_count}
        onClick={onVote}
        isLoading={isLoading}
        isAdmin={isAdmin}
      />
      <div
        className="flex-1 cursor-pointer overflow-x-hidden text-ellipsis"
        onClick={onThreadClick}
      >
        <p className="mb-1 line-clamp-2 break-words text-base font-medium">{proposal.title}</p>
        <p className="text-xs font-medium text-text-secondary">
          {categoryLabelMap[proposal.category]}
        </p>
      </div>

      {isAdmin && authToken && (
        <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
          <Select
            defaultValue={proposal.category}
            onValueChange={(val) =>
              updateProposal({ ...proposal, category: val as ProposalCategory })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(categoryLabelMap).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            defaultValue={proposal.status}
            onValueChange={(val) => updateProposal({ ...proposal, status: val as ProposalStatus })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ProposalStatus.PLANNED}>Requested</SelectItem>
              <SelectItem value={ProposalStatus.IN_PROGRESS}>In Progress</SelectItem>
              <SelectItem value={ProposalStatus.DONE}>Done</SelectItem>
            </SelectContent>
          </Select>

          <DeleteProposalDialog authToken={authToken} proposalId={proposal.id} />
        </div>
      )}
    </div>
  )
}

export default ThreadSummary
