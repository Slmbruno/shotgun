import React from 'react'
import { toast } from 'sonner'
import { ArrowBigDown, ArrowBigUp } from 'lucide-react'

import useAddUpVoteMutation from './useAddUpVoteMutation'
import useDeleteUpVoteMutation from './useDeleteUpVoteMutation'

import { Comment } from './useGetRecentCommentsQuery'
import { useSettingsStore } from '../../../stores'

type Props = {
  comment: Comment
}

const VoteButtons = ({ comment }: Props) => {
  const { mutateAsync: addUpVote } = useAddUpVoteMutation()
  const { mutateAsync: deleteUpVote } = useDeleteUpVoteMutation()

  const wallet = useSettingsStore((s) => s.wallet)

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={(e) => {
          e.stopPropagation()

          if (!wallet) {
            toast('Connect wallet to proceed!')
            return
          }

          addUpVote({ commentId: comment.id })
        }}
      >
        <ArrowBigUp size={20} className="stroke-text-secondary" />
      </button>

      <p>{comment.up_votes}</p>

      <button
        onClick={(e) => {
          e.stopPropagation()

          if (!wallet) {
            toast('Connect wallet to proceed!')
            return
          }

          deleteUpVote({ commentId: comment.id })
        }}
      >
        <ArrowBigDown size={20} className="stroke-text-secondary" />
      </button>
    </div>
  )
}

export default VoteButtons
