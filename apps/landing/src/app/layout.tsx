import type { Metadata } from "next"
import { Funnel_Display, Geist, Geist_Mono } from "next/font/google"

import "./globals.css"

import { TooltipProvider } from "~/components/ui/Tooltip"

import { SOCIAL_LINKS } from "@shotgun/constants/socials"

import { AuthProvider } from "~/context/AuthContext"
import PrivyClientProvider from "~/context/PrivyClientProvider"
import TanstackQueryClientProvider from "../context/TanstackQueryClientProvider"
import { ScreenWidthProvider } from "../context/useScreenWidthProvider"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const funnelDisplay = Funnel_Display({
  variable: "--font-funnel-display",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Shotgun.fun - Your Crypto Trading Terminal",
  description:
    "Discover top traders, copy trade them and invest in the next moonshots. Join now and get cashback on every trade. Low fees, fast execution trading bot.",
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
  openGraph: {
    type: "website",
    siteName: "Shotgun.fun",
    title: "Shotgun.fun",
    description:
      "Discover top traders, copy trade them and invest in the next moonshots. Join now and get cashback on every trade. Low fees, fast execution trading bot.",
    url: "https://shotgun.fun",
    images: [{ url: "https://shotgun.fun/Thumbnail.jpg" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shotgun.fun",
    description:
      "Discover top traders, copy trade them and invest in the next moonshots. Join now and get cashback on every trade. Low fees, fast execution trading bot.",
    creator: "@shotgundotfun",
    site: SOCIAL_LINKS.TWITTER,
    images: [{ url: "https://shotgun.fun/Thumbnail.jpg" }],
  },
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
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${funnelDisplay.variable} antialiased`}
      >
        <PrivyClientProvider>
          <TanstackQueryClientProvider>
            <TooltipProvider delayDuration={0}>
              <ScreenWidthProvider>
                <AuthProvider>{children}</AuthProvider>
              </ScreenWidthProvider>
            </TooltipProvider>
          </TanstackQueryClientProvider>
        </PrivyClientProvider>
      </body>
    </html>
  )
}
