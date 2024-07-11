import React from 'react'

import { Button } from './ui'

import { useSettingsStore } from '../stores'

const ConnectButton = () => {
  const { connect } = useSettingsStore((s) => s.actions)

  return (
    <Button
      className="whitespace-nowrap"
      onClick={() => connect('0x1501cf2e9afd2624a485e675427609a1932772ec')}
    >
      Connect Wallet
    </Button>
  )
}

export default ConnectButton
