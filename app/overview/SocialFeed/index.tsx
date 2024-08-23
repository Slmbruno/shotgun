'use client'

import React from 'react'
import Identicon from 'react-identicons'

import { useDateFormat } from '../../../hooks'
import useGetRecentCommentsQuery from './useGetRecentCommentsQuery'

import VoteButtons from './VoteButtons'
import ThreadDialog from './ThreadDialog'

import { cn } from '../../../utils'
import { formatAddress } from '../../../utils/format'

const SocialFeed = () => {
  const { data } = useGetRecentCommentsQuery()

  const formatDate = useDateFormat()

  // TODO:  add snap effect on scroll list elements
  return (
    <div className="custom-scrollbar max-h-80 overflow-auto rounded-xl border border-border-background">
      {data?.map((comment, index) => (
        <div
          key={comment.id}
          className={cn('flex flex-col gap-3 px-4 py-3', {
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
              <ThreadDialog comment={comment} />

              <p>{comment.replies.length}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default SocialFeed
