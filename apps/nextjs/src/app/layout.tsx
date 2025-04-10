import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"

import "./globals.css"

import Script from "next/script"

import AppProvider from "../components/AppProvider"
import { FeatureEnabled } from "~/components/FeatureEnabled"

export const metadata: Metadata = {
  title: "Shotgun.fun",
  description: "Shotgun.fun",
  icons: [
    {
      rel: "icon",
      type: "image/png",
      sizes: "16x16",
      url: "/Shotgun.Fun_Favicon_16x16.svg",
    },
  ],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable}`}>
      <head>
        <FeatureEnabled featureFlag="DEV_ENV">
          <Script src="//unpkg.com/react-scan/dist/auto.global.js" strategy="beforeInteractive" />
        </FeatureEnabled>
      </head>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  )
}
