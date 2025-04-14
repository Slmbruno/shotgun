import React from "react"
import { Share2 } from "lucide-react"

import CopyButton from "~/components/ui/CopyButton"

import { getTimeDifference } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { copyClipboard } from "~/utils"
import { Proposal } from "../types"
import { categoryLabelMap, statusColor, statusLabel } from "../utils"
import VotingIndicator from "./VotingIndicator"

interface Props {
  data: Proposal
  detailed?: boolean
  isLoading?: boolean
  onThreadClick?: () => void
  onVote: () => void
}

const Thread = ({ data, detailed, onThreadClick }: Props) => {
  const { category, creator, description, address, date, title, status, id } = data

  return (
    <div
      className={`border-background-surface1 bg-background-surface hover:border-border flex flex-col gap-5 rounded-2xl border border-transparent p-4 shadow-[0_1px_3px_1px_rgb(17,20,34,15%),0_1px_2px_rgba(17,20,34,0.3)] lg:gap-6 lg:rounded-[20px] ${
        !detailed ? "hover:border-border cursor-pointer" : ""
      }`}
      onClick={onThreadClick}
    >
      <div className="flex">
        <VotingIndicator proposal={data} />

        <div className="ml-6 flex-1">
          <p className="mb-3 text-sm font-semibold" style={{ color: statusColor[status] }}>
            {statusLabel[status]}
          </p>
          <h2 className="mb-2 text-lg font-medium">{title}</h2>
          <p className="text-text-secondary mb-1 text-xs font-medium sm:text-sm">
            {categoryLabelMap[category]}
          </p>
        </div>

        <div>
          <div className="text-muted-foreground flex items-center gap-8">
            {/* <Tooltip title="Share"> */}
            <button className="hover:text-text">
              <Share2
                onClick={(e) => {
                  e.stopPropagation()
                  copyClipboard(window.location.host + "/proposals/" + id)
                }}
              />
            </button>
            {/* </Tooltip> */}

            {/* <TwitterShareButton
              url={window.location.host + '/proposals/' + id}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
              <Twitter className="hover:text-text" />
            </TwitterShareButton> */}
          </div>
        </div>
      </div>

      <div className="bg-border-secondary h-px" />

      <p
        className={`text-text-secondary text-sm break-words whitespace-pre-wrap ${
          detailed ? "" : "line-clamp-3"
        }`}
      >
        {description}
      </p>

      {address && (
        <div className="flex items-center justify-end gap-2">
          <p className="text-text-secondary text-xs">Reported address:</p>

          <div className="border-border-secondary bg-background-surface1 hover:bg-border flex cursor-pointer items-center justify-between gap-1 rounded-md border px-2 py-1">
            <p className="text-text-secondary text-xs">{formatAddress(address)}</p>
            <CopyButton size={14} text={address} />
          </div>
        </div>
      )}

      <div className="bg-border-background -mb-2 h-px" />

      <footer className="flex flex-wrap items-start justify-between gap-4">
        <p className="text-text-secondary text-xs">Posted {getTimeDifference(Number(date))}</p>

        {detailed && (
          <div className="flex items-center gap-2">
            <p className="text-text-secondary text-xs">Proposed by:</p>

            <div
              className="border-border-secondary bg-background-surface1 hover:bg-border flex cursor-pointer items-center justify-between gap-1 rounded-md border px-2 py-1"
              onClick={() => copyClipboard(creator)}
            >
              <p className="text-text-secondary text-xs">{formatAddress(creator)}</p>
              <CopyButton size={14} text={creator} />
            </div>
          </div>
        )}
      </footer>
    </div>
  )
}

export default Thread
