import type { Metadata } from "next"

import "./globals.css"

import { Geist, Geist_Mono } from "next/font/google"
import Script from "next/script"

import { FeatureEnabled } from "~/components/FeatureEnabled"

import "./globals.css"

import { Suspense } from "react"

import Layout from "~/components/Layout"
import Loader from "~/components/Loader"
import { ThemeProvider } from "~/components/ThemeProvider"
import { Toaster } from "~/components/ui/Sonner"
import { TooltipProvider } from "~/components/ui/Tooltip"

import { AuthProvider } from "@shotgun/auth"
import { SOCIAL_LINKS } from "@shotgun/constants/socials"
import { cn } from "@shotgun/utils"

import { ScreenWidthProvider } from "~/context/ScreenWidthProvider"
import TanstackQueryClientProvider from "~/context/TanstackQueryClientProvider"
import { env } from "~/env"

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
        <FeatureEnabled featureFlag="DEV_ENV">
          <Script src="//unpkg.com/react-scan/dist/auto.global.js" strategy="beforeInteractive" />
        </FeatureEnabled>
      </head>

      <body className={cn("antialiased", geistSans.variable, geistMono.variable)}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          themes={["light", "dark", "system", "acl-blue"]}
        >
          <TanstackQueryClientProvider>
            <Suspense //TODO: CHECK
              fallback={
                <div className="grid h-screen w-screen place-content-center">
                  <Loader contained />
                </div>
              }
            >
              <ScreenWidthProvider>
                <AuthProvider
                  config={{
                    domain: env.NEXT_PUBLIC_AUTH0_DOMAIN,
                    clientId: env.NEXT_PUBLIC_AUTH0_CLIENT_ID,
                    audience: env.NEXT_PUBLIC_AUTH0_AUDIENCE,
                    apiPath: env.NEXT_PUBLIC_API_URL,
                    redirectPathname: "",
                    appUrl: env.NEXT_PUBLIC_APP_URL,
                    landingUrl: env.NEXT_PUBLIC_LANDING_URL,
                  }}
                >
                  {/* <MoonPayContextProvider> */}
                  <TooltipProvider delayDuration={0}>
                    <Layout>{children}</Layout>
                  </TooltipProvider>
                  <Toaster richColors />
                  {/* </MoonPayContextProvider> */}
                </AuthProvider>
              </ScreenWidthProvider>
            </Suspense>
          </TanstackQueryClientProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
