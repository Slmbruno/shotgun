import { Suspense } from "react"

import { AuthProvider } from "~/context/AuthContext"
import { ScreenWidthProvider } from "~/context/ScreenWidthProvider"
import TanstackQueryClientProvider from "../context/TanstackQueryClientProvider"
import Layout from "./Layout"
import Loader from "./Loader"
import { Toaster } from "./ui/Sonner"
import { TooltipProvider } from "./ui/Tooltip"

const AppProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <TanstackQueryClientProvider>
      <AuthProvider>
        <Suspense //TODO: CHECK
          fallback={
            <div className="grid h-screen w-screen place-content-center">
              <Loader contained />
            </div>
          }
        >
          <ScreenWidthProvider>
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
          </ScreenWidthProvider>
        </Suspense>
      </AuthProvider>
    </TanstackQueryClientProvider>
  )
}

export default AppProvider
