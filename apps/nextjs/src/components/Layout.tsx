import React from "react"

import { WatchlistBar } from "~/app/trade/spot/_components/WatchlistBar"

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

        <div className="relative mt-[calc(var(--spacing-mobile-header)+var(--spacing-watchlist-bar))] h-[calc(100vh-(var(--spacing-mobile-header))] overflow-auto lg:mt-[calc(var(--spacing-header)+var(--spacing-watchlist-bar))] lg:h-[calc(100vh-(var(--spacing-footer))-var(--spacing-header)-var(--spacing-watchlist-bar)))]">
          <PnlTrackerWidget />
          <WalletTrackerWidget />

          <PanelsWrapper>{children}</PanelsWrapper>
        </div>

        <FooterBar />
      </OnboardingWrapper>
    </div>
  )
}

export default Layout
