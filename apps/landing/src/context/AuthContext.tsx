"use client"

import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import { useRouter, useSearchParams } from "next/navigation"
import * as auth0 from "auth0-js"

import { UserProfile } from "@shotgun/types/account"
import handleApiResponse from "@shotgun/utils/api"

import { env } from "~/env"

interface AuthContextType {
  isAlpha: boolean
  authToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  webAuth: auth0.WebAuth
  login: (connection?: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAlpha, setIsAlpha] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authToken, setAuthToken] = useState<string | null>(null)

  const searchParams = useSearchParams()

  const router = useRouter()

  const webAuth = new auth0.WebAuth({
    responseType: "code",
    scope: "openid profile email",
    domain: env.NEXT_PUBLIC_AUTH0_DOMAIN,
    audience: env.NEXT_PUBLIC_AUTH0_AUDIENCE,
    clientID: env.NEXT_PUBLIC_AUTH0_CLIENT_ID,
    redirectUri: env.NEXT_PUBLIC_API_URL + "/auth0/callback",
  })

  const getUser = useCallback(async (authToken: string) => {
    async function fetchUser(accessToken: string): Promise<UserProfile | null> {
      const url = new URL(`${env.NEXT_PUBLIC_API_URL}/users/me`)

      const res = await fetch(url.toString(), {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      })

      return await handleApiResponse(res)
    }

    const user = await fetchUser(authToken)

    if (user) {
      setAuthToken(authToken)
      localStorage.setItem("authToken", authToken)
      //setIsAlpha(user.tags.includes("alpha"))
      setIsAlpha(true)
      return user
    }
  }, [])

  const logout = useCallback(() => {
    setAuthToken(null)
    setIsAuthenticated(false)
    router.push(env.NEXT_PUBLIC_LANDING_URL)
  }, [router])

  const login = (connection?: string) => {
    const width = 500
    const height = 600
    const left = (window.screen.width - width) / 2
    const top = (window.screen.height - height) / 2

    const popupUrl = `${window.location.origin}/popup${connection ? `?connection=${connection}` : ""}`

    window.open(popupUrl, "windowPopup", `width=${width},height=${height},left=${left},top=${top}`)

    window.addEventListener("storage", (e) => {
      if (e.key === "access_token") {
        const newAccessToken = e.newValue

        if (!newAccessToken) return

        void (async () => {
          try {
            const user = await getUser(newAccessToken)

            localStorage.removeItem("access_token")

            router.push(`${env.NEXT_PUBLIC_APP_URL}?access_token=${newAccessToken}`)

            /** 
            if (user?.tags.includes("alpha")) {
              router.push(`${env.NEXT_PUBLIC_APP_URL}?access_token=${newAccessToken}`)
            } else {
              router.push(`${env.NEXT_PUBLIC_LANDING_URL}/waitlist`)
            }*/

            setIsAuthenticated(true)
          } catch (e) {
            console.log(e)
          }
        })()
      }
    })
  }

  useEffect(() => {
    const logoutParam = searchParams.get("logout")

    if (logoutParam) {
      const authToken = localStorage.getItem("authToken")

      if (authToken) {
        localStorage.removeItem("authToken")
        setAuthToken(null)
        setIsAuthenticated(false)
        setIsAlpha(false)
      }

      const newUrl = new URL(window.location.href)
      newUrl.searchParams.delete("logout")
      window.history.replaceState({}, document.title, newUrl.toString())
    }
  }, [logout, searchParams])

  useEffect(() => {
    const initialize = async () => {
      const params = new URLSearchParams(window.location.search)
      const authToken = localStorage.getItem("authToken") ?? params.get("access_token")

      if (!authToken) {
        setIsLoading(false)
        return
      }

      try {
        await getUser(authToken)

        const newUrl = new URL(window.location.href)
        newUrl.searchParams.delete("access_token")
        window.history.replaceState({}, document.title, newUrl.toString())

        setIsAuthenticated(true)
      } catch (e) {
        console.log(e)
        params.delete("access_token")
      } finally {
        setIsLoading(false)
      }
    }

    void initialize()
  }, [getUser])

  return (
    <AuthContext.Provider
      value={{
        authToken,
        isAuthenticated,
        isAlpha,
        isLoading,
        webAuth,
        login,
        logout,
      }}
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
