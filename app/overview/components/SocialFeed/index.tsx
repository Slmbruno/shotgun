"use client"

import React from "react"

import { Table } from "~/components/ui/Table"

import useGetRecentCommentsQuery from "../../hooks/useGetRecentCommentsQuery"
import Thread from "./Thread"

const SocialFeed = () => {
  const { data } = useGetRecentCommentsQuery()

  // TODO:  add snap effect on scroll list elements
  return (
    <Table>
      {data?.map((comment, index) => <Thread key={comment.id} comment={comment} index={index} />)}
    </Table>
  )
}

export default SocialFeed
