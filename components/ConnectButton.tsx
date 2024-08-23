import React, { useState } from 'react'

import { Button, Input } from './ui'

import { useSettingsStore } from '../stores'
import { useIsDesktop } from '../hooks'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/Dialog'

const ConnectButton = () => {
  const [address, setAddress] = useState('0x1501cf2e9afd2624a485e675427609a1932772ec')
  const [referralLink, setReferralLink] = useState('')

  const { connect } = useSettingsStore((s) => s.actions)

  const isDesktop = useIsDesktop()

  const onSubmit = () => {
    connect(address)
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size={isDesktop ? 'medium' : 'small'} className="whitespace-nowrap">
          {isDesktop ? 'Connect Wallet' : 'Connect'}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Connect Your Wallet</DialogTitle>
        </DialogHeader>

        <form className="flex flex-col gap-4 p-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="address" className="text-base font-medium">
              Wallet Address <sup className="text-text-secondary">*</sup>
            </label>

            <Input
              id="address"
              placeholder="Insert the address you wish to connect"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="referralLink" className="text-base font-medium">
              Referral Link <span className="text-text-secondary">(Optional)</span>
            </label>

            <Input
              id="referralLink"
              placeholder="Insert the referral link here"
              value={referralLink}
              onChange={(e) => setReferralLink(e.target.value)}
            />
          </div>
        </form>

        <DialogFooter className="flex w-full gap-6">
          <DialogClose asChild>
            <Button variant="clear" className="w-full">
              Cancel
            </Button>
          </DialogClose>

          <DialogClose asChild>
            <Button className="w-full" onClick={onSubmit}>
              Connect
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ConnectButton
