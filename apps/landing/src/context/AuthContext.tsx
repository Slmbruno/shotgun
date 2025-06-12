"use client"

import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import { useRouter } from "next/navigation"
import * as auth0 from "auth0-js"

import { UserProfile } from "@shotgun/types/account"
import handleApiResponse from "@shotgun/utils/api"

import { env } from "~/env"

interface AuthContextType {
  isAlpha: boolean
  authToken: string | null
  isAuthenticated: boolean
  isAuthenticating: boolean
  webAuth: auth0.WebAuth
  login: (connection?: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authToken, setAuthToken] = useState<string | null>(null)
  const [isAlpha, setIsAlpha] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isAuthenticating, setIsAuthenticating] = useState(true)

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
      setIsAlpha(user.tags.includes("alpha"))
      return user
    }
  }, [])

  useEffect(() => {
    setIsAuthenticating(true)

    const initialize = async () => {
      const params = new URLSearchParams(window.location.search)
      const authToken = localStorage.getItem("authToken") ?? params.get("access_token")

      if (!authToken) {
        setIsAuthenticating(false)
        return
      }

      try {
        await getUser(authToken)

        const newUrl = new URL(window.location.href)
        newUrl.searchParams.delete("access_token")
        window.history.replaceState({}, document.title, newUrl.toString())

        setIsAuthenticated(true)
        setIsAuthenticating(false)
      } catch (e) {
        console.log(e)
        setIsAuthenticating(false)
        params.delete("access_token")
      }
    }

    void initialize()
  }, [getUser])

  const login = (connection?: string) => {
    const width = 500
    const height = 600
    const left = (window.screen.width - width) / 2
    const top = (window.screen.height - height) / 2

    const popupUrl = `${window.location.origin}/popup${connection ? `?connection=${connection}` : ""}`

    window.open(popupUrl, "windowPopup", `width=${width},height=${height},left=${left},top=${top}`)

    setIsAuthenticating(true)

    window.addEventListener("storage", (e) => {
      if (e.key === "access_token") {
        const newAccessToken = e.newValue

        if (!newAccessToken) return

        void (async () => {
          try {
            const user = await getUser(newAccessToken)

            localStorage.removeItem("access_token")

            if (user?.tags.includes("alpha")) {
              router.push(`${env.NEXT_PUBLIC_APP_URL}?access_token=${newAccessToken}`)
            } else {
              router.push(`${env.NEXT_PUBLIC_LANDING_URL}/waitlist`)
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
    localStorage.removeItem("authToken")
    setAuthToken(null)
    setIsAuthenticated(false)
    router.push(env.NEXT_PUBLIC_LANDING_URL)
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticating,
        authToken,
        isAuthenticated,
        isAlpha,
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
