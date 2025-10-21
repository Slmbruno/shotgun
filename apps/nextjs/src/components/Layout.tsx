import React from "react"

import { TopMoversWidget } from "../app/top-movers/_components/TopMoversWidget"
import { TrenchesWidget } from "../app/trenches/_components/TrenchesWidget"
import { WatchlistBar } from "~/app/trade/spot/_components/WatchlistBar"

import { cn } from "@shotgun/utils"

import AuthenticationOverlay from "./AuthenticationOverlay"
import FooterBar from "./FooterBar"
import Header from "./Header"
import OnboardingWrapper from "./OnboardingWrapper"
import PanelsWrapper from "./PanelsWrapper"
import { PnlTrackerWidget } from "./PnLTracker"
import { WalletTrackerWidget } from "./WalletTracker"

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="bg-background relative flex min-h-dvh w-screen flex-col font-[family-name:var(--font-geist-sans)]">
      <AuthenticationOverlay />

      <OnboardingWrapper>
        <Header />
        <WatchlistBar />

        <div
          className={cn(
            "relative mt-[calc(var(--spacing-mobile-header))] h-[calc(100dvh-(var(--spacing-mobile-header)))] overflow-auto",
            "lg:mt-[calc(var(--spacing-header)+var(--spacing-watchlist-bar))] lg:h-[calc(100dvh-(var(--spacing-footer))-var(--spacing-header)-var(--spacing-watchlist-bar)))]"
          )}
        >
          <PnlTrackerWidget />
          <WalletTrackerWidget />
          <TrenchesWidget />
          <TopMoversWidget />
          <PanelsWrapper>{children}</PanelsWrapper>
        </div>

        <FooterBar />
      </OnboardingWrapper>
    </div>
  )
}

export default Layout
