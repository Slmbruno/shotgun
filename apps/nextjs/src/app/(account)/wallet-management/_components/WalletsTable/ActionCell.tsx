import React from "react"
import { Star } from "lucide-react"

import DepositDialog from "~/app/(account)/wallet-management/_components/DepositDialog"
import WithdrawDialog from "~/app/(account)/wallet-management/_components/WithdrawDialog"
import DepositUSDCDialog from "~/app/trade/perps/_components/deposit-dialog"
import WithdrawUSDCDialog from "~/app/trade/perps/_components/withdraw-dialog"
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

  return (
    <div className="flex flex-[0.5] items-center justify-end gap-2">
      {isHyperliquidWallet ? (
        <DepositUSDCDialog manage />
      ) : (
        <DepositDialog title="Deposit" address={wallet.address} secondary />
      )}

      {isHyperliquidWallet ? <WithdrawUSDCDialog /> : <WithdrawDialog wallet={wallet} icon />}

      <ExportPrivateKeyDialog wallet={wallet} icon />

      <Tooltip>
        <TooltipTrigger
          disabled={isHyperliquidWallet}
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
                : "stroke-foreground-tertiary"
            )}
          />
        </TooltipTrigger>
        <TooltipContent>
          <p>{primaryWallet === wallet.address ? "Primary wallet" : "Set as primary wallet"}</p>
        </TooltipContent>
      </Tooltip>

      <DeleteWalletDialog wallet={wallet} disabled={isHyperliquidWallet} />
    </div>
  )
}

export default ActionCell
