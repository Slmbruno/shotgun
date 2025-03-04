/* eslint-disable @typescript-eslint/no-unsafe-assignment */

"use client"

import { Suspense } from "react"

import Loading from "~/app/loading"
import { AuthProvider } from "~/context/AuthContext"
import { ScreenWidthProvider } from "~/context/ScreenWidthProvider"
import TanstackQueryClientProvider from "../context/TanstackQueryClientProvider"
import Layout from "./Layout"
import { Toaster } from "./ui/Sonner"
import { TooltipProvider } from "./ui/Tooltip"

const AppProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <AuthProvider>
      <TanstackQueryClientProvider>
        <Suspense //TODO: CHECK
          fallback={
            <div className="grid h-screen w-screen place-content-center">
              <Loading />
            </div>
          }
        >
          <ScreenWidthProvider>
            <TooltipProvider delayDuration={0}>
              <Layout>{children}</Layout>
            </TooltipProvider>
          </ScreenWidthProvider>
          <Toaster
            richColors
            toastOptions={
              {
                // unstyled: true,
                // classNames: {
                //   error: 'bg-red-400',
                //   success: 'text-green-400',
                //   warning: 'text-yellow-400',
                //   info: 'bg-blue-400',
                // },
              }
            }
          />
        </Suspense>
      </TanstackQueryClientProvider>
    </AuthProvider>
  )
}

export default AppProvider
