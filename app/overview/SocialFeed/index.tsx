'use client'

import React from 'react'

import { useDateFormat } from '../../../hooks'
import useGetRecentCommentsQuery from './useGetRecentCommentsQuery'

import Thread from './Thread'

const SocialFeed = () => {
  const { data } = useGetRecentCommentsQuery()

  // TODO:  add snap effect on scroll list elements
  return (
    <div className="custom-scrollbar max-h-80 overflow-auto rounded-xl border border-border-background">
      {data?.map((comment, index) => <Thread key={comment.id} comment={comment} index={index} />)}
    </div>
  )
}

export default SocialFeed
