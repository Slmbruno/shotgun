import React from 'react'
import { toast } from 'sonner'
import { Copy, Share2 } from 'react-feather'

// import utc from 'dayjs/plugin/utc'
// import relativeTime from 'dayjs/plugin/relativeTime'
// dayjs.extend(relativeTime)
// dayjs.extend(utc)

import VotingIndicator from './VotingIndicator'

import { Proposal } from '../types'
import { copyClipboard } from '../../../utils'
import { formatAddress } from '../../../utils/format'
import { categoryLabelMap, statusColor, statusLabel } from '../utils'

interface Props {
  data: Proposal
  detailed?: boolean
  isLoading?: boolean
  onThreadClick?: () => void
  onVote: () => void
}

function Thread({ data, detailed, isLoading, onThreadClick, onVote }: Props) {
  const { category, creator, description, address, stats, title, status, vote_count, id } = data

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    copyClipboard(window.location.host + '/proposals/p/' + id)
    toast('Url copied to your clipboard!')
  }

  return (
    <div
      className={`flex flex-col gap-5 rounded-2xl border border-border border-transparent bg-background-surface p-4 shadow-[0_1px_3px_1px_rgb(17,20,34,15%),0_1px_2px_rgba(17,20,34,0.3)] lg:gap-6 lg:rounded-[20px] ${
        !detailed ? 'cursor-pointer hover:border-border' : ''
      }`}
      onClick={onThreadClick}
    >
      <div className="flex">
        <VotingIndicator
          hasVoted={stats.has_voted}
          totalVotes={vote_count}
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation()
            onVote()
          }}
          isLoading={isLoading}
        />

        <div className="ml-6 flex-1">
          <p className="mb-3 text-sm font-semibold" style={{ color: statusColor[status] }}>
            {statusLabel[status]}
          </p>
          <h2 className="mb-2 text-lg font-medium">{title}</h2>
          <p className="mb-1 text-xs font-medium text-text-secondary sm:text-sm">
            {categoryLabelMap[category]}
          </p>
        </div>

        <div>
          <div className="flex items-center gap-8 text-text-muted">
            {/* <Tooltip title="Share"> */}
            <button className="hover:text-text">
              <Share2 onClick={(e) => handleShareClick(e)} />
            </button>
            {/* </Tooltip> */}

            {/* <TwitterShareButton
              url={window.location.host + '/proposals/p/' + id}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
              <Twitter className="hover:text-text" />
            </TwitterShareButton> */}
          </div>
        </div>
      </div>

      <div className="h-px bg-border-secondary" />

      <p
        className={`whitespace-pre-wrap break-words text-sm text-text-secondary ${
          detailed ? '' : 'line-clamp-3'
        }`}
      >
        {description}
      </p>

      {address && (
        <div className="flex items-center justify-end gap-2">
          <p className="text-xs text-text-secondary">Reported address:</p>
          {/* <Tooltip trigger={['click']} title="Copied!"> */}
          <div
            className="flex cursor-pointer items-center justify-between gap-1 rounded-md border border-border-secondary bg-background-surface1 px-2 py-1 hover:bg-border"
            onClick={() => copyClipboard(address)}
          >
            <p className="text-xs text-text-secondary">{formatAddress(address)}</p>
            <Copy className="h-[14px] w-[14px] shrink-0" />
          </div>
          {/* </Tooltip> */}
        </div>
      )}

      <div className="-mb-2 h-px bg-border-background" />

      <footer className="flex flex-wrap items-start justify-between gap-4">
        {/* <p className="text-xs text-text-secondary">Posted {dayjs().to(dayjs.utc(date))}</p> */}
        {detailed && (
          <div className="flex items-center gap-2">
            <p className="text-xs text-text-secondary">Proposed by:</p>
            {/* <Tooltip trigger={['click']} title="Copied!"> */}
            <div
              className="flex cursor-pointer items-center justify-between gap-1 rounded-md border border-border-secondary bg-background-surface1 px-2 py-1 hover:bg-border"
              onClick={() => copyClipboard(creator.address)}
            >
              <p className="text-xs text-text-secondary">{formatAddress(creator.address)}</p>
              <Copy className="h-[14px] w-[14px] shrink-0" />
            </div>
            {/* </Tooltip> */}
          </div>
        )}
      </footer>
    </div>
  )
}

export default Thread
