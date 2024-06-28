'use client'

import React from 'react'
import Identicon from 'react-identicons'

import { Trade } from '../../types'
import { formatAddress } from '../../utils/format'

const TraderCell = ({ data }: { data: Trade }) => {
  return (
    <div className="flex items-center gap-2">
      <div className="grid size-4 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary">
        <Identicon string={data.wallet_address} size={16} />
      </div>
      <p>{formatAddress(data.wallet_address)}</p>
    </div>
  )
}

export default TraderCell
