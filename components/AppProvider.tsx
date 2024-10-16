"use client"

import { Suspense } from "react"

import Layout from "../components/Layout"
import { Toaster } from "../components/ui/Sonner"
import { TooltipProvider } from "../components/ui/Tooltip"
import TanstackQueryClientProvider from "../context/TanstackQueryClientProvider"

const AppProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <TanstackQueryClientProvider>
      <Suspense fallback={<div>Loading...</div>}>
        <TooltipProvider>
          <Layout>{children}</Layout>
        </TooltipProvider>
        <Toaster
          richColors
          toastOptions={
            {
              // TODO : remove richcolors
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
