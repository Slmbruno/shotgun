import React from 'react'
import { Suspense } from 'react'

import Layout from '../components/Layout'
import { Toaster } from '../components/ui/Sonner'
import { TooltipProvider } from '../components/ui/Tooltip'
import TanstackQueryClientProvider from '../context/TanstackQueryClientProvider'

const AppProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <TanstackQueryClientProvider>
      <Suspense>
        <TooltipProvider>
          <Layout>{children}</Layout>
        </TooltipProvider>
        <Toaster />
      </Suspense>
    </TanstackQueryClientProvider>
  )
}

export default AppProvider
