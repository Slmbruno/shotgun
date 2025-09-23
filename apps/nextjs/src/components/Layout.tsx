import React from "react"

import AuthenticationOverlay from "./AuthenticationOverlay"
import FooterBar from "./FooterBar"
import Header from "./Header"
import OnboardingWrapper from "./OnboardingWrapper"
import { PnlTrackerWidget } from "./PnLTracker"
import { WalletTrackerWidget } from "./WalletTracker"

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="bg-background relative flex min-h-dvh w-screen flex-col font-[family-name:var(--font-geist-sans)]">
      <AuthenticationOverlay />

      <OnboardingWrapper>
        {/* <div className="to-foreground/6 from-background/0 absolute inset-0 bg-gradient-to-br" /> */}

        <Header />

        <div className="relative mt-[var(--spacing-mobile-header)] h-[calc(100vh-(var(--spacing-mobile-header)))] w-full overflow-auto lg:mt-[var(--spacing-header)] lg:h-[calc(100vh-(var(--spacing-footer))-(var(--spacing-header)))]">
          {children}
        </div>

        <PnlTrackerWidget />
        <WalletTrackerWidget />

        <FooterBar />
      </OnboardingWrapper>
    </div>
  )
}

export default Layout
