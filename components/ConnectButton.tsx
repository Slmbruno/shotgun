import React from 'react'

import { Button } from './ui'

import { useSettingsStore } from '../stores'
import { useIsDesktop } from '../hooks'

const ConnectButton = () => {
  const { connect } = useSettingsStore((s) => s.actions)

  const isDesktop = useIsDesktop()

  return (
    <Button
      size={isDesktop ? 'medium' : 'small'}
      className="whitespace-nowrap"
      onClick={() => connect('0x1501cf2e9afd2624a485e675427609a1932772ec')}
    >
      {isDesktop ? 'Connect Wallet' : 'Connect'}
    </Button>
  )
}

export default ConnectButton
