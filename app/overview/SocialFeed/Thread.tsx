'use client'

import React, { useState } from 'react'
import Identicon from 'react-identicons'
import { MessageSquare } from 'react-feather'

import { useDateFormat } from '../../../hooks'

import VoteButtons from './VoteButtons'
import ThreadDialog from './ThreadDialog'

import { cn } from '../../../utils'
import { Comment } from './useGetRecentCommentsQuery'
import { formatAddress } from '../../../utils/format'

type Props = {
  comment: Comment
  index: number
}

const Thread = ({ comment, index }: Props) => {
  const [showThread, setShowThread] = useState(false)

  const formatDate = useDateFormat()

  return (
    <div
      onClick={() => setShowThread(true)}
      className={cn('flex cursor-pointer flex-col gap-3 px-4 py-3', {
        'border-t border-border-background': index > 0,
      })}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="absolute right-0 top-0 size-4 rounded-full bg-primary" />

          <Identicon string={comment.wallet_address} size={24} />
        </div>
        <div>
          <p>{formatAddress(comment.wallet_address)}</p>
          <p className="text-text-muted">{formatDate(Number(comment.timestamp))}</p>
        </div>
      </div>

      <p className="text-text-secondary">{comment.comment}</p>

      <div className="flex justify-between">
        <VoteButtons comment={comment} />

        <div className="flex items-center gap-1">
          <MessageSquare size={20} className="stroke-text-secondary hover:stroke-white" />

          <p>{comment.replies.length}</p>
        </div>
      </div>

      {showThread && (
        <ThreadDialog
          comment={comment}
          isOpen={showThread}
          setIsOpen={() => setShowThread(!showThread)}
        />
      )}
    </div>
  )
}

export default Thread
