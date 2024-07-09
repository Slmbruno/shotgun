import React from 'react'

import { Button } from './ui'

import { useSettingsStore } from '../stores'

const ConnectButton = () => {
  const { connect } = useSettingsStore((s) => s.actions)

  return (
    <Button
      className="whitespace-nowrap"
      onClick={() => connect('0x4cd80aa0ce4881eb8679eda1f6fbe3d89aec0f7f')}
    >
      Connect Wallet
    </Button>
  )
}

export default ConnectButton
