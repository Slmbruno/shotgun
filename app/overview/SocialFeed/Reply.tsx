import React, { useState } from 'react'
import { toast } from 'sonner'
import Identicon from 'react-identicons'
import { MessageSquare } from 'react-feather'

import { useDateFormat } from '../../../hooks'

import CommentForm from './CommentForm'
import VoteButtons from './VoteButtons'

import { useSettingsStore } from '../../../stores'
import { Comment } from './useGetRecentCommentsQuery'
import { formatAddress } from '../../../utils/format'

type Props = {
  reply: Comment
}

const Reply = ({ reply }: Props) => {
  const [showReplyBox, setShowReplyBox] = useState(false)

  const wallet = useSettingsStore((s) => s.wallet)

  const formatDate = useDateFormat()

  console.log('reply', reply)
  return (
    <div key={reply.id}>
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="absolute right-0 top-0 size-4 rounded-full bg-primary" />
          <Identicon string={reply.wallet_address} size={24} />
        </div>

        <div>
          <p>{formatAddress(reply.wallet_address)}</p>
          <p className="text-text-muted">{formatDate(Number(reply.timestamp))}</p>
        </div>
      </div>

      <p className="p-3">{reply.comment}</p>

      <div className="flex items-center justify-between">
        <VoteButtons comment={reply} />

        <button
          onClick={() => {
            if (!wallet) {
              toast('Connect wallet to proceed!')
              return
            }

            setShowReplyBox(true)
          }}
          className="flex items-center gap-1"
        >
          <MessageSquare size={20} />
          <p>Reply</p>
        </button>
      </div>

      {showReplyBox && <CommentForm comment={reply} onClose={() => setShowReplyBox(false)} />}

      {reply.replies.length > 0 && (
        <div className="flex flex-col p-4">
          {reply.replies.map((entry) => (
            <Reply reply={entry} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Reply
