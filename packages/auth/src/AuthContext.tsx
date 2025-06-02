"use client"

import React, { createContext, ReactNode, useContext, useEffect, useState } from "react"
import * as auth0 from "auth0-js"

import { UserProfile } from "@shotgun/types/account"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import type { AuthConfig } from "./config"

interface AuthContextType {
  isAuthenticated: boolean
  isAuthenticating: boolean
  login: (connection?: string) => void
  logout: () => void
  config: AuthConfig
  webAuth: auth0.WebAuth
}

const AuthContext = createContext<AuthContextType | null>(null)

interface AuthProviderProps {
  children: ReactNode
  config: AuthConfig
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children, config }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isAuthenticating, setIsAuthenticating] = useState(true)

  const authToken = useAccountStore((s) => s.authToken)
  const { setProfile, setAuthToken } = useAccountStore((s) => s.actions)

  const webAuth = new auth0.WebAuth({
    responseType: "code",
    scope: "openid profile email",
    domain: config.domain,
    clientID: config.clientId,
    redirectUri: config.apiPath + "/auth0/callback",
  })

  async function setUser(authToken: string) {
    const user = await fetchUser(authToken)

    if (!user) {
      // TODO: handle this better
      setProfile(null)
      return
    }

    setProfile(user)
    setAuthToken(authToken)

    return user
  }

  useEffect(() => {
    setIsAuthenticating(true)

    const getUser = async () => {
      const params = new URLSearchParams(window.location.search)
      const accessToken = authToken ?? params.get("access_token")

      if (!accessToken) {
        setIsAuthenticating(false)
        return
      }

      try {
        await setUser(accessToken)

        const newUrl = new URL(window.location.href)
        newUrl.searchParams.delete("access_token")
        window.history.replaceState({}, document.title, newUrl.toString())

        setIsAuthenticated(true)
        setIsAuthenticating(false)
      } catch (e) {
        console.log(e)
        alert("No user found")
        setProfile(null)
        setAuthToken(null)
        setIsAuthenticating(false)
        params.delete("access_token")
      }
    }

    void getUser()
  }, [authToken])

  const login = (connection?: string) => {
    const width = 500
    const height = 600
    const left = (window.screen.width - width) / 2
    const top = (window.screen.height - height) / 2

    const popupUrl = connection ? `popup?connection=${connection}` : "popup"

    window.open(popupUrl, "windowPopup", `width=${width},height=${height},left=${left},top=${top}`)

    setIsAuthenticating(true)

    window.addEventListener("storage", (e) => {
      if (e.key === "access_token") {
        const newAccessToken = e.newValue

        if (!newAccessToken) return

        void (async () => {
          try {
            const user = await setUser(newAccessToken)

            localStorage.removeItem("access_token")

            if (user?.tags.includes("alpha")) {
              window.location.href = `https://app.shotgun.fun?access_token=${newAccessToken}`
            } else {
              window.location.href = "https://shotgun.fun/waitlist"
            }

            setIsAuthenticated(true)
            setIsAuthenticating(false)
          } catch (e) {
            console.log(e)
            setIsAuthenticating(false)
          }
        })()
      }
    })
  }

  const logout = () => {
    setProfile(null)
    setAuthToken(null)
    setIsAuthenticated(false)
    window.location.href = "https://shotgun.fun/"
  }

  async function fetchUser(accessToken: string): Promise<UserProfile | null> {
    const url = new URL(`${config.apiPath}/users/me`)

    const res = await fetch(url.toString(), {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    })

    return await handleApiResponse(res)
  }

  return (
    <AuthContext.Provider
      value={{ isAuthenticating, isAuthenticated, config, webAuth, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }

  return context
}
