import { useState } from "react"
import { FlameIcon } from "lucide-react"

import { useBurnTokensMutation } from "~/app/traders/spot/_hooks/useBurnTokensMutation"
import { useGetFrozenAccountsQuery } from "~/app/traders/spot/_hooks/useGetFrozenAccountsQuery"

import BurnDialogTable from "~/app/trade/spot/_components/BurnDialogTable"
import { useWalletBalancesStore } from "~/app/trade/spot/_components/useWalletBalancesStore"
import { Button } from "~/components/ui"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { useAccountStore } from "@shotgun/zustand"

import { confirmTransactionsToaster } from "~/app/utils/transactions"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { getBurnableAddresses } from "./utils"

type Props = {
  tokenAddress: string
  walletAddresses: string[]
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}

const BurnTokenDialog = ({ tokenAddress, walletAddresses, isOpen, setIsOpen }: Props) => {
  const [isConfirming, setIsConfirming] = useState<boolean>(false)
  const [selected, setSelected] = useState<{ wallet: string; tokenAddresses: string[] }[]>(
    walletAddresses.map((wallet) => ({ wallet, tokenAddresses: [tokenAddress] }))
  )

  const authToken = useAccountStore((s) => s.authToken)
  const { burnWalletTokens } = useWalletBalancesStore((s) => s.actions)

  const isDesktop = useIsDesktop()
  const { mutateAsync: burnTokens } = useBurnTokensMutation()
  const frozenAccounts = useGetFrozenAccountsQuery(walletAddresses)

  const handleBurnTokens = async () => {
    if (!authToken) return null

    setIsOpen(false)
    setIsConfirming(false)

    for (const walletAddress of walletAddresses) {
      const tokenAddresses = selected.find((s) => s.wallet === walletAddress)?.tokenAddresses

      if (!tokenAddresses) continue

      const burnableAddresses = getBurnableAddresses(
        frozenAccounts[walletAddress] ?? [],
        tokenAddresses
      )

      const burnResult = await burnTokens({ walletAddress, burnableAddresses })

      for (const [tx, tokenAddresses] of Object.entries(burnResult)) {
        const res = await confirmTransactionsToaster([tx], {
          loadingToastText: "Burning tokens...",
          successToastText: "Tokens burned successfully!",
          failedToastText: "Failed to burn tokens",
          mixedToastText: "Failed to burn some tokens",
        })

        if (res) {
          burnWalletTokens(walletAddress, tokenAddresses)
        }
      }
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="group">
              <FlameIcon
                className="stroke-foreground-secondary group-hover:stroke-primary-red size-4 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation()
                  setIsOpen(true)
                }}
              />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Burn Token</TooltipContent>
      </Tooltip>

      <DialogContent width={isDesktop ? "md" : "mobile"} onClick={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>Burn Dust Tokens</DialogTitle>
        </DialogHeader>

        <DialogBody className="overflow-auto p-0! lg:max-h-[400px]">
          {isConfirming ? (
            <p className="text-foreground-secondary p-4">
              Are you sure you want to burn these tokens? <br />
              Burnt tokens will be permanently lost and cannot be recovered.
            </p>
          ) : (
            <BurnDialogTable
              tokenAddress={tokenAddress}
              walletAddresses={walletAddresses}
              onSelectionChange={setSelected}
            />
          )}
        </DialogBody>

        <DialogFooter className="gap-2">
          <Button
            variant="destructive"
            className="w-full"
            disabled={selected.length === 0}
            onClick={async () => {
              if (isConfirming) {
                await handleBurnTokens()
              } else {
                setIsConfirming(true)
              }
            }}
          >
            {selected.length === 0 ? "Select tokens" : "Burn"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default BurnTokenDialog
