import React from "react"
import { Star } from "lucide-react"

import DepositDialog from "~/app/(account)/wallet-management/_components/DepositDialog"
import WithdrawDialog from "~/app/(account)/wallet-management/_components/WithdrawDialog"
import { buttonVariants } from "~/components/ui/Button"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import DeleteWalletDialog from "../DeleteWalletDialog"
import ExportPrivateKeyDialog from "../ExportPrivateKeyDialog"

type Props = {
  wallet: Wallet
}

const ActionCell = ({ wallet }: Props) => {
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const { setPrimaryWallet } = useAccountStore((s) => s.actions)
  const isHyperliquidWallet = wallet.chain === ChainKeys.HYPERLIQUID

  if (isHyperliquidWallet) {
    return null
  }

  return (
    <div className="flex flex-[0.5] items-center justify-end gap-2">
      <DepositDialog title="Deposit" address={wallet.address} secondary />

      <WithdrawDialog wallet={wallet} icon />

      <ExportPrivateKeyDialog wallet={wallet} icon />

      <Tooltip>
        <TooltipTrigger
          className={buttonVariants({ variant: "ghost", size: "icon" })}
          onClick={(e) => {
            if (primaryWallet === wallet.address) return

            e.stopPropagation()
            setPrimaryWallet(wallet.address)
          }}
        >
          <Star
            size={16}
            className={cn(
              primaryWallet === wallet.address
                ? "stroke-primary fill-primary"
                : "stroke-muted-foreground"
            )}
          />
        </TooltipTrigger>
        <TooltipContent>
          <p>{primaryWallet === wallet.address ? "Primary wallet" : "Set as primary wallet"}</p>
        </TooltipContent>
      </Tooltip>

      <DeleteWalletDialog wallet={wallet} />
    </div>
  )
}

export default ActionCell
