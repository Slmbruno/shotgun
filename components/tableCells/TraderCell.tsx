'use client'

import React from 'react'
import Identicon from 'react-identicons'

import { useIsDesktop } from '../../hooks'

import { formatAddress } from '../../utils/format'
import { cn, copyClipboard } from '../../utils'
import { UserReferralStats } from '../../app/referral/hooks/useUserLeaderboardQuery'

type Props = {
  data: {
    wallet_address: string
    tier?: UserReferralStats['tier']
  }
}

const TraderCell = ({ data }: Props) => {
  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <div className="flex items-center gap-2">
        <div className="grid size-4 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary">
          <Identicon string={data.wallet_address} size={16} />
        </div>
        <p>{formatAddress(data.wallet_address)}</p>
      </div>
    )
  }

  return (
    <button
      className="flex flex-col"
      onClick={(e) => {
        e.stopPropagation()
        copyClipboard(data.wallet_address)
      }}
    >
      <p className="text-[#5689D6] underline">{formatAddress(data.wallet_address, 2)}</p>

      {data.tier && (
        <div
          className={cn('capitalize', data.tier.includes('1') ? 'text-primary' : 'text-yellow-500')}
        >
          {data.tier.replace('_', ' ')}
        </div>
      )}
    </button>
  )
}

export default TraderCell
