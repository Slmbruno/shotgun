"use client"

import React from "react"

import useGetRecentCommentsQuery from "../../_hooks/useGetRecentCommentsQuery"

import { TableWrapper } from "~/components/ui/Table"

import Thread from "./Thread"

const SocialFeed = () => {
  const { data } = useGetRecentCommentsQuery()

  return (
    <TableWrapper>
      {data?.map((comment, index) => <Thread key={comment.id} comment={comment} index={index} />)}
    </TableWrapper>
  )
}

export default SocialFeed
