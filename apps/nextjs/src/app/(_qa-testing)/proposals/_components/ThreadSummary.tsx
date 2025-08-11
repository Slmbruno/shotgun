import React from "react"
import { useRouter } from "next/navigation"

import { useUpdateProposalMutation } from "../_hooks"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../components/ui/Select"

import { Proposal, ProposalCategory, ProposalStatus } from "../types"
import { categoryLabelMap } from "../utils"
import { DeleteProposalDialog } from "./Modals"
import VotingIndicator from "./VotingIndicator"

interface Props {
  proposal: Proposal
  isAdmin: boolean
  authToken?: string
  onThreadClick?: () => void
}

function ThreadSummary({ proposal, authToken, isAdmin, onThreadClick }: Props) {
  const router = useRouter()

  const { mutate: updateProposal } = useUpdateProposalMutation(proposal.id, authToken)

  // if (isPending) return <Loading page />

  return (
    <div
      onClick={() => isAdmin && router.push(`/proposals/${proposal.id}`)}
      className="border-background-surface1 bg-background-surface hover:bg-hover-surface1! flex gap-4 rounded-2xl border p-4 shadow-[0_1px_3px_1px_rgb(17,20,34,15%),0_1px_2px_rgba(17,20,34,0.3)]"
    >
      <VotingIndicator proposal={proposal} small />

      <div
        className="flex-1 cursor-pointer overflow-x-hidden text-ellipsis"
        onClick={onThreadClick}
      >
        <p className="mb-1 line-clamp-2 text-base font-medium break-words">{proposal.title}</p>
        <p className="text-foreground-tertiary text-xs font-medium">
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
