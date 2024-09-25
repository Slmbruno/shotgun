'use client'

import React, { useState } from 'react'

import { TabSwitch } from './ui'
import { useIsDesktop } from '../hooks'

const PerpsSwitch = () => {
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')

  const isDesktop = useIsDesktop()

  return (
    <TabSwitch
      role="perps"
      activeTab={activeTab}
      size={isDesktop ? 'medium' : 'small'}
      onChange={setActiveTab}
      tabs={[
        { value: 'Perps', label: 'Perps' },
        { value: 'Spot', label: 'Spot' },
      ]}
    />
  )
}

export default PerpsSwitch
