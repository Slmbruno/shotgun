import type { Metadata } from "next"
import { Funnel_Display, Geist, Geist_Mono } from "next/font/google"

import "./globals.css"

import { TooltipProvider } from "~/components/ui/Tooltip"

import { AuthProvider } from "@shotgun/auth"
import { SOCIAL_LINKS } from "@shotgun/constants/socials"

import { env } from "~/env"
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
  title: "Shotgun - Your Crypto Trading Terminal",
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
        <TanstackQueryClientProvider>
          <TooltipProvider delayDuration={0}>
            <ScreenWidthProvider>
              <AuthProvider
                config={{
                  domain: env.NEXT_PUBLIC_AUTH0_DOMAIN,
                  clientId: env.NEXT_PUBLIC_AUTH0_CLIENT_ID,
                  audience: env.NEXT_PUBLIC_AUTH0_AUDIENCE,
                  apiPath: env.NEXT_PUBLIC_API_URL,
                  appUrl: env.NEXT_PUBLIC_APP_URL,
                  landingUrl: env.NEXT_PUBLIC_LANDING_URL,
                  redirectPathname: "/popup",
                }}
              >
                {children}
              </AuthProvider>
            </ScreenWidthProvider>
          </TooltipProvider>
        </TanstackQueryClientProvider>
      </body>
    </html>
  )
}
