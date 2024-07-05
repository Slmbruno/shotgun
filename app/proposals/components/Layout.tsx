import React, { useState } from 'react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { ArrowLeft, X as CrossIcon } from 'react-feather'

import { Button } from '../../../components/ui'
import ConnectButton from '../../../components/ConnectButton'
import { SubmitProposalDialog } from './Modals'

import { categoryPathLabelMap } from '../utils'
import { useSettingsStore } from '../../../stores'
import { formatAddress } from '../../../utils/format'
import { WALLET_MENU_WIDTH } from '../../../constants'

interface Props {
  children: React.ReactNode
  isRoot?: boolean
  previousPage?: string
  title: string
  onSubmitSuccess?: () => void
}

const Layout = ({ children, isRoot = false, previousPage = '', title, onSubmitSuccess }: Props) => {
  const [showModal, setShowModal] = useState(false)

  const router = useRouter()

  const connectedWallet = useSettingsStore((s) => s.wallet)
  const { resetAddress } = useSettingsStore((s) => s.actions)

  const handleSubmitClick = () => {
    if (connectedWallet) {
      setShowModal(true)
    } else {
      toast('You need to connect a wallet to submit proposals')
    }
  }

  return (
    <div className="mx-auto flex w-full flex-col py-10 text-loss-focus" style={{ maxWidth: 1330 }}>
      <div className="mb-36 flex h-full flex-col lg:mb-0">
        <div className="flex flex-col gap-4">
          {!isRoot && (
            <div
              onClick={() => router.push('/proposals')}
              className="group flex cursor-pointer items-center gap-1 px-4 sm:px-0"
            >
              <ArrowLeft className="h-4 w-4 stroke-text-secondary group-hover:stroke-text sm:h-6 sm:w-6" />
              <p className="font-medium text-text-secondary group-hover:text-text sm:text-sm">
                {!previousPage || previousPage === 'proposals'
                  ? 'Proposals'
                  : categoryPathLabelMap[previousPage as string]}
              </p>
            </div>
          )}
          <div className="mb-8 flex w-full items-center justify-between gap-2 px-4 sm:gap-4 sm:px-0">
            <h1
              className={`whitespace-nowrap font-semibold ${
                isRoot ? 'text-2xl' : 'text-lg lg:text-2xl'
              }`}
            >
              {title}
            </h1>
            <div className="flex w-full justify-end gap-4">
              {connectedWallet ? (
                <div className="relative flex h-8 max-w-[120px] flex-1 items-center gap-2 rounded-xl border border-border bg-background p-[10px] sm:h-10 sm:max-w-[282px]">
                  {/* {walletProviders[connectedWallet?.provider].logo} */}

                  <p className="truncate text-xs font-medium text-text-secondary sm:text-sm">
                    {formatAddress(connectedWallet?.address || '')}
                  </p>
                  <button
                    className="absolute right-[6px] rounded-md bg-background p-1 hover:bg-hover"
                    onClick={resetAddress}
                  >
                    <CrossIcon className="size-5" />
                  </button>
                </div>
              ) : (
                <ConnectButton />
              )}
              {/* {!isMobile && (
              <> */}
              {connectedWallet ? (
                <Button
                  className="flex-1"
                  style={{ maxWidth: WALLET_MENU_WIDTH }}
                  onClick={() => connectedWallet && handleSubmitClick()}
                >
                  Submit Proposal
                </Button>
              ) : (
                // <Tooltip title="Connect wallet to submit a proposal">
                <Button
                  className="flex-1 cursor-auto bg-primary-dark opacity-60 hover:!bg-primary-dark"
                  style={{ maxWidth: WALLET_MENU_WIDTH }}
                  onClick={() => connectedWallet && handleSubmitClick()}
                >
                  Submit Proposal
                </Button>
                // </Tooltip>
              )}
              {/* </>
            )} */}
            </div>
          </div>
        </div>

        {children}

        {/* {isMobile && (
        <div className="fixed right-5" style={{ bottom: BUTTON_BOTTOM_POSITION }}>
          <Button
            className="flex h-14 w-14 items-center justify-center !rounded-xl bg-opacity-90"
            disabled={!connectedWallet}
            onClick={handleSubmitClick}
          >
            <SubmitIcon className="size-6" />
          </Button>
        </div>
      )} */}

        <SubmitProposalDialog
          open={showModal}
          onSuccess={onSubmitSuccess}
          onClose={() => setShowModal(false)}
        />
      </div>
    </div>
  )
}

export default Layout
