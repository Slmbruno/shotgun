import { useQueryClient } from "@tanstack/react-query"
import { ArrowUp } from "lucide-react"
import { toast } from "sonner"

import { useAddVoteMutation, useDeleteVoteMutation } from "../_hooks"
import { queryKeys } from "../_hooks/queryKeys"

import { cn } from "@shotgun/utils"
import { abbreviate } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { Proposal } from "../types"

interface WrapperProps {
  children: React.ReactNode
  isConnected: boolean | null
}

const Wrapper = ({ children, isConnected }: WrapperProps) => {
  if (!isConnected) {
    return (
      // <Tooltip title="Connect Wallet">
      <div>{children}</div>
      // </Tooltip>
    )
  }

  return <>{children}</>
}

interface Props {
  proposal: Proposal
  small?: boolean
}

const VotingIndicator = ({ proposal, small }: Props) => {
  const displayVotes =
    proposal.vote_count > 1000
      ? abbreviate(proposal.vote_count, { decimals: 1 })
      : proposal.vote_count

  const queryClient = useQueryClient()

  const activeWallet = useAccountStore((s) => s.activeWallets[0])

  const { mutate: addVoteMutation, isPending: isAddLoading } = useAddVoteMutation()
  const { mutate: deleteVoteMutation, isPending: isDeleteLoading } = useDeleteVoteMutation()

  const handleVoteClick = async (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.stopPropagation()

    if (!activeWallet) {
      toast.info("Connect a wallet to proceed!")
      return
    }

    const queryKey = queryKeys.proposalsByStatus(proposal.status)

    if (proposal.stats.has_voted) {
      deleteVoteMutation({ proposalId: proposal.id, queryKey })
    } else {
      addVoteMutation({ proposalId: proposal.id, queryKey })
    }

    await queryClient.invalidateQueries({ queryKey: queryKeys.proposal(proposal.id) })
    await queryClient.invalidateQueries({ queryKey: queryKeys.proposals })
  }

  return (
    <Wrapper isConnected={activeWallet ? true : false}>
      <button
        className={cn(
          "flex shrink-0 flex-col items-center overflow-hidden rounded-[10px] shadow-[0px_2px_6px_2px_rgba(0,0,0,15%),_0px_1px_2px_rgba(0,0,0,30%)] disabled:pointer-events-none",
          {
            "h-12 w-10": small,
            "h-[64px] w-[48px]": !small,
            "bg-primary text-background": proposal.stats.has_voted,
            "border-primary bg-background-surface1 text-foreground-tertiary hover:bg-hover-surface1 hover:text-foreground border":
              !proposal.stats.has_voted,
          }
        )}
        disabled={isAddLoading || isDeleteLoading}
        onClick={handleVoteClick}
      >
        <ArrowUp
          className={cn("flex-1", {
            "stroke-[3px]": proposal.stats.has_voted,
            "size-4": small,
            "size-5": !small,
          })}
        />
        <p
          className={`flex flex-1 items-center justify-center ${
            small ? "text-[11px]" : "text-sm"
          } ${proposal.stats.has_voted ? "font-bold" : "font-medium"}`}
        >
          {small ? displayVotes : proposal.vote_count}
        </p>
      </button>
    </Wrapper>
  )
}

export default VotingIndicator
