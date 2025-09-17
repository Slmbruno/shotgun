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
import { formatSolAmount, lamportsToSol } from "@shotgun/utils/format"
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
      return `Claimable above ${formatSolAmount(lamportsToSol(MIN_LAMPORTS))} SOL`
    } else if (claimLoading) {
      return "Claiming..."
    }

    return "Claim Rewards"
  }, [isClaimDisabled, claimableLamports, claimLoading])

  return (
    <Card className="col-span-1 overflow-visible!">
      <CardContent className="flex h-full flex-col justify-between">
        <p className="text-foreground-tertiary">Rewards</p>
        <div className="flex flex-col gap-7">
          <div className="flex items-center gap-2 text-5xl font-semibold">
            {claimableQuery.isLoading ? "..." : formatSolAmount(lamportsToSol(claimableLamports))}
            <Image src="/Solana.svg" alt="SOL" width={32} height={32} />
          </div>

          <div className="flex flex-col gap-3">
            <WalletSelectDropdown wallet={selectedWallet} setSelectedWallet={setSelectedWallet} />

            <Button disabled={isClaimDisabled} onClick={handleClaim}>
              {buttonText}
            </Button>
          </div>
        </div>

        <Image
          className="absolute -top-5 -right-5"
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
