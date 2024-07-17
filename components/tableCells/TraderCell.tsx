'use client'

import React from 'react'
import Identicon from 'react-identicons'

import { formatAddress } from '../../utils/format'

type Props = {
  address: string
}

const TraderCell = ({ address }: Props) => {
  return (
    <div className="flex items-center gap-2">
      <div className="grid size-4 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary">
        <Identicon string={address} size={16} />
      </div>
      <p>{formatAddress(address)}</p>
    </div>
  )
}

export default TraderCell
