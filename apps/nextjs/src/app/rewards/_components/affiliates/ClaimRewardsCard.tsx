"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import { toast } from "sonner"

import { useClaimableQuery, useClaimRewardsMutation } from "@shotgun/hooks"

import { txSubmittedToaster } from "~/app/swap/_components/SwapToaster"
import WalletSelectDropdown from "~/app/swap/_components/WalletSelectDropdown"
import { Card, CardContent } from "~/components/Card"
import { Button } from "~/components/ui"

import { ClaimableType } from "@shotgun/types/affiliates"
import { formatAmount, lamportsToSol } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"

type ClaimRewardsCardProps = {
  type: ClaimableType
}

export const MIN_LAMPORTS = 0.01 * 1e9 // 0.01 SOL in lamports

const ClaimRewardsCard = ({ type }: ClaimRewardsCardProps) => {
  const [claimLoading, setClaimLoading] = useState(false)

  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const [selectedWallet, setSelectedWallet] = useState<string>(primaryWallet ?? "")

  const claimMutation = useClaimRewardsMutation()
  const claimableQuery = useClaimableQuery(apiBaseUrl, type)

  const handleClaim = async () => {
    if (!selectedWallet) {
      toast.error("Please select a wallet")
      return
    }

    setClaimLoading(true)

    try {
      const res = await claimMutation.mutateAsync({
        baseUrl: apiBaseUrl,
        type,
        wallet_address: selectedWallet,
      })

      txSubmittedToaster(res.tx_hash)

      toast.success(`Claim initiated for wallet: ${selectedWallet}`)
    } finally {
      setClaimLoading(false)
    }
  }

  const claimableLamports = claimableQuery.data?.amount ?? 0

  const isClaimDisabled =
    !selectedWallet || claimableQuery.isLoading || claimLoading || claimableLamports < MIN_LAMPORTS

  const buttonText = useMemo(() => {
    if (isClaimDisabled && claimableLamports < MIN_LAMPORTS) {
      return `Claimable above ${formatAmount(lamportsToSol(MIN_LAMPORTS))} SOL`
    } else if (claimLoading) {
      return "Claiming..."
    }

    return "Claim Rewards"
  }, [isClaimDisabled, claimableLamports, claimLoading])

  return (
    <Card className="col-span-1 overflow-visible!">
      <CardContent className="flex h-full flex-col p-4 lg:p-6">
        <p className="text-foreground-secondary text-sm">
          {type === "affiliate" ? "Referrals Rewards" : "Cashback Rewards"}
        </p>

        <div className="mt-5 flex items-center gap-3 text-2xl font-semibold lg:mt-6 lg:text-5xl">
          <Image src="/Solana.svg" alt="SOL" width={32} height={32} className="size-6 lg:size-8" />
          {claimableQuery.isLoading ? "..." : formatAmount(lamportsToSol(claimableLamports))}
        </div>

        <div className="mt-4 flex w-full flex-col gap-4 lg:mt-5">
          <WalletSelectDropdown wallet={selectedWallet} setSelectedWallet={setSelectedWallet} />

          <Button className="w-full" disabled={isClaimDisabled} onClick={handleClaim}>
            {buttonText}
          </Button>
        </div>

        <Image
          className="absolute top-2 right-2 h-[78px] w-[75px] lg:top-3 lg:right-3 lg:h-[92px] lg:w-[89px]"
          src="/affiliates/lock&key.png"
          alt="lock & key"
          width={150}
          height={155}
          quality={100}
        />
      </CardContent>
    </Card>
  )
}

export default ClaimRewardsCard
