import React from 'react'
import { Suspense } from 'react'
import { SkeletonTheme } from 'react-loading-skeleton'

import Layout from '../components/Layout'
import { Toaster } from '../components/ui/Sonner'
import { TooltipProvider } from '../components/ui/Tooltip'
import TanstackQueryClientProvider from '../context/TanstackQueryClientProvider'

const AppProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <SkeletonTheme baseColor="#25293D" highlightColor="#353B52">
      <TanstackQueryClientProvider>
        <Suspense>
          <TooltipProvider>
            <Layout>{children}</Layout>
          </TooltipProvider>
          <Toaster />
        </Suspense>
      </TanstackQueryClientProvider>
    </SkeletonTheme>
  )
}

export default AppProvider
