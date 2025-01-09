"use client"

import { Suspense } from "react"

import Layout from "../components/Layout"
import { Toaster } from "../components/ui/Sonner"
import { TooltipProvider } from "../components/ui/Tooltip"

import Loading from "~/app/loading"
import TanstackQueryClientProvider from "../context/TanstackQueryClientProvider"

const AppProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <TanstackQueryClientProvider>
      <Suspense //TODO: CHECK
        fallback={
          <div className="grid h-screen w-screen place-content-center">
            <Loading />
          </div>
        }
      >
        <TooltipProvider delayDuration={0}>
          <Layout>{children}</Layout>
        </TooltipProvider>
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
  )
}

export default AppProvider
