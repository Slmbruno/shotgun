import type { Metadata } from "next"

import "./globals.css"

import { Geist, Geist_Mono } from "next/font/google"
import Script from "next/script"

import AppProvider from "../components/AppProvider"
import { FeatureEnabled } from "~/components/FeatureEnabled"

import "./globals.css"

import { ThemeProvider } from "~/components/ThemeProvider"

import { cn } from "@shotgun/utils"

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
  icons: [
    {
      rel: "icon",
      type: "image/svg",
      sizes: "16x16",
      url: "/Shotgun.Fun_Favicon.svg",
    },
  ],
  openGraph: {
    images: [{ url: "https://app.shotgun.fun/Shotgun.Fun_Thumbnail.jpg" }],
  },
  twitter: {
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
          <AppProvider>{children}</AppProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
