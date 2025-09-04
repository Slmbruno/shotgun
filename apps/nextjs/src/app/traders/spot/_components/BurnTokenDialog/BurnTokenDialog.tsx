import { useState } from "react"
import { FlameIcon } from "lucide-react"

import useSpotWalletData from "../../[address]/_hooks/useSpotWalletData"

import BurnDialogTable from "~/app/trade/spot/_components/BurnDialogTable"
import { Button } from "~/components/ui"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { useAccountStore } from "@shotgun/zustand"

import { handleBurn } from "./utils"

type Props = {
  tokenAddress: string
  walletAddress: string
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}

const BurnTokenDialog = ({ tokenAddress, walletAddress, isOpen, setIsOpen }: Props) => {
  const [selected, setSelected] = useState<string[]>([tokenAddress])
  const [isConfirming, setIsConfirming] = useState<boolean>(false)
  const walletData = useSpotWalletData(walletAddress)

  const burnTokenText = selected.length === 0 ? "Select tokens" : "Burn"

  const authToken = useAccountStore((s) => s.authToken)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <FlameIcon
          className="size-4 cursor-pointer text-red-400"
          onClick={(e) => {
            e.stopPropagation()
            setIsOpen(true)
          }}
        />
      </DialogTrigger>

      <DialogContent width="lg" onClick={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>Burn Tokens 🔥</DialogTitle>
        </DialogHeader>

        <DialogBody>
          {isConfirming ? (
            <DialogDescription>
              Are you sure you want to burn these tokens? Burnt tokens will be permanently lost and
              cannot be recovered.
            </DialogDescription>
          ) : (
            <BurnDialogTable
              tokenAddress={tokenAddress}
              walletAddress={walletAddress}
              walletData={walletData}
              onSelectionChange={setSelected}
            />
          )}
        </DialogBody>
        <DialogFooter className="gap-2">
          {isConfirming ? (
            <Button
              variant="destructive"
              onClick={() =>
                handleBurn(authToken, walletAddress, selected, setIsConfirming, setIsOpen)
              }
            >
              Burn
            </Button>
          ) : (
            <Button
              onClick={() => {
                setIsConfirming(true)
              }}
              disabled={selected.length === 0}
            >
              <FlameIcon className="size-4 text-red-400" />
              {burnTokenText}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default BurnTokenDialog
