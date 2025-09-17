import type { Metadata } from "next"

import "./globals.css"

import { Suspense } from "react"
import { Geist, Geist_Mono } from "next/font/google"
import Script from "next/script"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"

import { WalletDataProvider } from "./trade/spot/_components/useWalletData"
import Layout from "~/components/Layout"
import Loader from "~/components/Loader"
import SettingsInitializer from "~/components/SettingsInitializer"
import { ThemeProvider } from "~/components/ThemeProvider"
import { TooltipProvider } from "~/components/ui/Tooltip"

import { SOCIAL_LINKS } from "@shotgun/constants/socials"
import { cn } from "@shotgun/utils"

import { WalletBalancesWebsocketProvider } from "~/app/traders/favorites/WalletBalancesWebsocketProvider"
import { WalletTradesWebsocketProvider } from "~/app/traders/favorites/WalletTradesWebsocketProvider"
import { AblyClientProvider } from "~/context/AblyClientProvider"
import { AuthProvider } from "~/context/AuthContext"
import { CountdownTimerProvider } from "~/context/CountdownTimerContext"
import PrivyClientProvider from "~/context/PrivyClientProvider"
import { ScreenWidthProvider } from "~/context/ScreenWidthProvider"
import TanstackQueryClientProvider from "~/context/TanstackQueryClientProvider"
import ToasterProvider from "~/context/ToasterProvider"
import { TxClientProvider } from "~/context/TransactionsClientProvider"
import HyperliquidSubscriptions from "./trade/perps/hyperliquid-subscriptions"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Shotgun.fun",
  description: "Shotgun.fun",
  keywords: [
    "Shotgun.fun",
    "Shotgun",
    "fun",
    "gun",
    "shot",
    "gunfun",
    "Trading",
    "Terminal",
    "Copy Trade",
  ],
  icons: [
    {
      rel: "icon",
      type: "image/png",
      sizes: "16x16",
      url: "/brand/favicon/16x16.png",
    },
    {
      rel: "icon",
      type: "image/png",
      sizes: "32x32",
      url: "/brand/favicon/32x32.png",
    },
    {
      rel: "icon",
      type: "image/png",
      sizes: "48x48",
      url: "/brand/favicon/48x48.png",
    },
    {
      rel: "icon",
      type: "image/png",
      sizes: "64x64",
      url: "/brand/favicon/64x64.png",
    },
    {
      rel: "icon",
      type: "image/png",
      sizes: "96x96",
      url: "/brand/favicon/96x96.png",
    },
    {
      rel: "icon",
      type: "image/png",
      sizes: "192x192",
      url: "/brand/favicon/192x192.png",
    },
  ],
  openGraph: {
    type: "website",
    siteName: "Shotgun.fun",
    title: "Shotgun.fun",
    description: "Shotgun.fun",
    url: "https://app.shotgun.fun",
    images: [{ url: "https://app.shotgun.fun/Shotgun.Fun_Thumbnail.jpg" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shotgun.fun",
    description: "Shotgun.fun",
    creator: "@shotgundotfun",
    site: SOCIAL_LINKS.TWITTER,
    images: [{ url: "https://app.shotgun.fun/Shotgun.Fun_Thumbnail.jpg" }],
  },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* {env.NODE_ENV === "development" && (
          <Script src="//unpkg.com/react-scan/dist/auto.global.js" strategy="beforeInteractive" />
        )} */}
        <Script
          strategy="beforeInteractive"
          src="/static/charting_library/charting_library.standalone.js"
        />
      </head>

      <body
        suppressHydrationWarning
        className={cn("antialiased", geistSans.variable, geistMono.variable)}
      >
        <SpeedInsights />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          themes={["light", "dark", "system", "acl-blue"]}
        >
          <TanstackQueryClientProvider>
            <Analytics />
            <PrivyClientProvider>
              <AblyClientProvider>
                <WalletBalancesWebsocketProvider>
                  <WalletDataProvider>
                    <HyperliquidSubscriptions />
                    <WalletTradesWebsocketProvider>
                      <SettingsInitializer>
                        <Suspense //TODO: CHECK
                          fallback={
                            <div className="grid h-screen w-screen place-content-center">
                              <Loader contained />
                            </div>
                          }
                        >
                          <ScreenWidthProvider>
                            <CountdownTimerProvider>
                              <TxClientProvider>
                                <AuthProvider>
                                  <TooltipProvider delayDuration={0}>
                                    <Layout>{children}</Layout>
                                  </TooltipProvider>
                                  <ToasterProvider />
                                </AuthProvider>
                              </TxClientProvider>
                            </CountdownTimerProvider>
                          </ScreenWidthProvider>
                        </Suspense>
                      </SettingsInitializer>
                    </WalletTradesWebsocketProvider>
                  </WalletDataProvider>
                </WalletBalancesWebsocketProvider>
              </AblyClientProvider>
            </PrivyClientProvider>
          </TanstackQueryClientProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
