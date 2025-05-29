import React from "react"
import { Info } from "lucide-react"

import { useAccountStore } from "@shotgun/zustand"

import LoginDialog from "./LoginDialog"

const AuthProtectionOverlay = ({ children }: { children: React.ReactNode }) => {
  const authToken = useAccountStore((s) => s.authToken)

  return (
    <>
      {!authToken && (
        <div className="bg-background/[0.01] absolute inset-0 z-50 grid size-full place-content-center backdrop-blur-[2px]">
          <div className="bg-background from-background/0 to-foreground/[0.04] flex w-80 flex-col gap-4 rounded-lg bg-gradient-to-b">
            <div className="border-border flex items-center gap-2 border-b p-3">
              <Info className="size-4" />
              <p className="text-sm font-medium">Login to use this feature</p>
            </div>

            <p className="text-muted-foreground p-3">
              This feature is only available to registered users.
            </p>

            <div className="border-border flex justify-end border-t p-3">
              <LoginDialog />
            </div>
          </div>
        </div>
      )}

      <>{children}</>
    </>
  )
}

export default AuthProtectionOverlay
