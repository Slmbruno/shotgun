"use client"

import React, { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"

import { useAccountStore } from "@shotgun/zustand"

const OnboardingWrapper = ({ children }: { children: React.ReactNode }) => {
  const [loaderProgress, setLoaderProgress] = useState(0)

  const router = useRouter()

  const isInitialized = useAccountStore((s) => s.isInitialized)
  const isOnboarded = useAccountStore((s) => s.onboarded)
  const { setOnboarded } = useAccountStore((s) => s.actions)

  useEffect(() => {
    if (isOnboarded) return

    const startTime = Date.now()
    const duration = 2000

    const timer2 = setTimeout(() => {
      setOnboarded(true)

      const randomRedirect = Math.random() < 0.5

      if (randomRedirect) {
        router.push("/trenches?onboard=true")
      } else {
        router.push("/traders?onboard=true")
      }
    }, duration)

    const updateLoader = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min((elapsed / duration) * 100, 100)

      setLoaderProgress(progress)

      if (progress < 100) {
        requestAnimationFrame(updateLoader)
      }
    }

    requestAnimationFrame(updateLoader)

    return () => {
      clearTimeout(timer2)
    }
  }, [isOnboarded, setOnboarded, router])

  if (isInitialized && !isOnboarded)
    return (
      <div className="relative grid h-dvh w-dvw place-content-center">
        <div className="absolute-center size-[400px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.2)_0%,transparent_100%)] blur-[244px] will-change-transform" />

        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="relative">
            <Image src="/Onboarding-wallet-empty.svg" alt="Wallet" width={280} height={200} />
            <div className="absolute-center top-[38px] h-[4px] w-[60%] rounded-full bg-black/50">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#23DD29] to-[#C4F07D] transition-all duration-75 ease-linear"
                style={{ width: `${loaderProgress}%` }}
              />
            </div>
          </div>

          <div className="text-foreground-secondary text-center">
            <p className="text-base font-medium transition-opacity duration-500">
              Setting up your wallets
            </p>
          </div>
        </div>
      </div>
    )

  return children
}

export default OnboardingWrapper
