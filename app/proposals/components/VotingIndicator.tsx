import { toast } from 'sonner'
import { ArrowUp } from 'react-feather'
import { useQueryClient } from '@tanstack/react-query'

import { useAddVoteMutation, useDeleteVoteMutation } from '../hooks'

import { cn } from '../../../utils'
import { Proposal } from '../types'
import { queryKeys } from '../constants/queryKeys'
import { useSettingsStore } from '../../../stores'
import { abbreviateNumber } from '../../../utils/format'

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
    proposal.vote_count > 1000 ? abbreviateNumber(proposal.vote_count, true) : proposal.vote_count

  const queryClient = useQueryClient()

  const connectedWallet = useSettingsStore((s) => s.wallet)

  const { mutate: addVoteMutation, isPending: isAddLoading } = useAddVoteMutation()
  const { mutate: deleteVoteMutation, isPending: isDeleteLoading } = useDeleteVoteMutation()

  const handleVoteClick = async () => {
    if (!connectedWallet) {
      toast('You need to connect a wallet to vote on proposals')
      return
    }

    const queryKey = queryKeys.proposalsByStatus(proposal.status)

    console.log(proposal.stats)

    if (proposal.stats.has_voted) {
      deleteVoteMutation({ proposalId: proposal.id, queryKey })
    } else {
      addVoteMutation({ proposalId: proposal.id, queryKey })
    }

    queryClient.invalidateQueries({ queryKey: queryKeys.proposal(proposal.id) })
    queryClient.invalidateQueries({ queryKey: queryKeys.proposals })
  }

  return (
    <Wrapper isConnected={connectedWallet ? true : false}>
      <button
        className={cn(
          'flex shrink-0 flex-col items-center overflow-hidden rounded-[10px] shadow-[0px_2px_6px_2px_rgba(0,0,0,15%),_0px_1px_2px_rgba(0,0,0,30%)] disabled:pointer-events-none',
          {
            'h-12 w-10': small,
            'h-[64px] w-[48px]': !small,
            'bg-primary text-background hover:bg-secondary-hover': proposal.stats.has_voted,
            'border border-primary bg-background-surface1 text-text-secondary hover:bg-hover-surface1 hover:text-text':
              !proposal.stats.has_voted,
          }
        )}
        disabled={isAddLoading || isDeleteLoading}
        onClick={(e) => {
          e.stopPropagation()
          handleVoteClick()
        }}
      >
        <ArrowUp
          className={cn('flex-1', {
            'stroke-[3px]': proposal.stats.has_voted,
            'size-4': small,
            'size-5': !small,
          })}
        />
        <p
          className={`flex flex-1 items-center justify-center ${
            small ? 'text-[11px]' : 'text-sm'
          } ${proposal.stats.has_voted ? 'font-bold' : 'font-medium'}`}
        >
          {small ? displayVotes : proposal.vote_count}
        </p>
      </button>
    </Wrapper>
  )
}

export default VotingIndicator
