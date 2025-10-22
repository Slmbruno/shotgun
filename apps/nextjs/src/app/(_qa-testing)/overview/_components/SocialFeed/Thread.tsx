"use client"

import React, { useState } from "react"
import { MessageSquare } from "lucide-react"

import { useDateFormatter } from "@shotgun/hooks"

import Identicon from "~/components/Identicon"
import { TableBodyRow, TableCell } from "~/components/ui/Table"

import { formatAddress } from "@shotgun/utils/format"

import VoteButtons from "../VoteButtons"
import ThreadDialog from "./ThreadDialog"
import { Comment } from "./types"

type Props = {
  comment: Comment
  index: number
}

const Thread = ({ comment }: Props) => {
  const [showThread, setShowThread] = useState(false)

  const { formatDate } = useDateFormatter()

  return (
    <TableBodyRow onClick={() => setShowThread(true)}>
      <TableCell className="flex-col items-start! gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="bg-primary absolute top-0 right-0 size-4 rounded-full" />

            <Identicon string={comment.wallet_address} size={24} />
          </div>
          <div>
            <p>{formatAddress(comment.wallet_address)}</p>
            <p className="text-foreground-tertiary">{formatDate(Number(comment.timestamp))}</p>
          </div>
        </div>

        <p className="text-foreground-tertiary">{comment.comment}</p>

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
      </TableCell>
    </TableBodyRow>
  )
}

export default Thread
