'use client'

import React from 'react'
import { Share } from 'lucide-react'
import Identicon from 'react-identicons'

import { useDateFormat } from '../../../hooks'
import useGetRecentCommentsQuery from './useGetRecentCommentsQuery'

import { cn } from '../../../utils'
import { formatAddress } from '../../../utils/format'

const SocialFeed = () => {
  const { data } = useGetRecentCommentsQuery()

  const formatDate = useDateFormat()

  // TODO:  add snap effect on list elements
  return (
    <div className="custom-scrollbar max-h-80 overflow-auto rounded-xl border border-border-background">
      {data?.map((comment, index) => (
        <div
          key={comment.id}
          className={cn('flex flex-col gap-3 px-4 py-3', {
            'border-t border-border-background': index > 0,
          })}
        >
          <div className="flex justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute right-0 top-0 size-4 rounded-full bg-primary" />

                <Identicon string={comment.wallet_address} size={24} />
              </div>
              <div>
                <p className="text-loss-focus">
                  Name{' '}
                  <span className="text-text-secondary">
                    {formatAddress(comment.wallet_address)}
                  </span>
                </p>
                <p className="text-text-muted">{formatDate(Number(comment.timestamp))}</p>
              </div>
            </div>

            <button className="p-1.5">
              <Share size={12} className="shrink-0 stroke-loss-focus" />
            </button>
          </div>
          <p>{comment.comment}</p>
        </div>
      ))}
    </div>
  )
}

export default SocialFeed
