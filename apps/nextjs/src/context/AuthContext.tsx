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
import { useIdentityToken, useLogin, usePrivy } from "@privy-io/react-auth"
import * as auth0 from "auth0-js"
import { toast } from "sonner"

import { UserProfile } from "@shotgun/types/account"
import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"

async function fetchUser(authToken: string): Promise<UserProfile | undefined | null> {
  const url = new URL(`${env.NEXT_PUBLIC_API_URL}/users/me`)

  try {
    const res = await fetch(url.toString(), {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
    })

    if (res.ok) {
      return (await res.json()) as UserProfile
    }

    // SERVER DOWN
    if (res.status >= 500) {
      console.log("🔴 Server down (500)")
      env.NEXT_PUBLIC_DEV_ENV === "true" && alert("Server down")
      return undefined
    }

    // AUTH FAILED
    if (res.status === 401 || res.status === 403) {
      console.log("🔐 Auth failed:", res.status, "- token may be expired")
      env.NEXT_PUBLIC_DEV_ENV === "true" && alert("Unknown Server Error")
      return null
    }

    console.log("❌ Unknown server error:", res.status)

    env.NEXT_PUBLIC_DEV_ENV === "true" && alert("Unknown Server Error")

    return null
  } catch (error) {
    // Network errors, timeouts, etc. - don't logout
    console.log("🌐 Network error in fetchUser:", error)
    throw error // Let the caller handle network errors
  }
}

interface AuthContextType {
  isAuthenticated: boolean
  isAuthenticating: boolean
  isLoggingOut: boolean
  login: (connection?: string) => void
  logout: () => Promise<void>
  loginPrivy: () => void
  webAuth: auth0.WebAuth
}

const AuthContext = createContext<AuthContextType | null>(null)

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isAuthenticating, setIsAuthenticating] = useState(true)

  const accessToken = useSearchParams().get("access_token")

  const authToken = useAccountStore((s) => s.authToken)
  const { resetAccountStore } = useAccountStore((s) => s.actions)
  const router = useRouter()

  const { identityToken } = useIdentityToken()
  const { getAccessToken, logout: logoutPrivy } = usePrivy()

  const { setProfile, setAuthToken } = useAccountStore((s) => s.actions)

  const { login: loginPrivy } = useLogin({
    onComplete: () => {
      getAccessToken()
        .then(async (token) => {
          const response = await fetch(
            `${env.NEXT_PUBLIC_API_URL}/auth0/wallet?access_token=${token}&id_token=${identityToken}`,
            { method: "GET" }
          )

          const data = (await response.json()) as { access_token: string; h: string; t: number }

          setAuthToken(data.access_token)
        })
        .catch(() => {
          toast.error("Unexpected error during login, please try again.")
        })
    },
    onError: () => {
      toast.error("Login failed, please try again.")
    },
  })

  const webAuth = new auth0.WebAuth({
    responseType: "code",
    scope: "openid profile email",
    domain: env.NEXT_PUBLIC_AUTH0_DOMAIN,
    audience: env.NEXT_PUBLIC_AUTH0_AUDIENCE,
    clientID: env.NEXT_PUBLIC_AUTH0_CLIENT_ID,
    redirectUri: env.NEXT_PUBLIC_API_URL + "/auth0/callback",
  })

  const getUser = useCallback(
    async (authToken: string) => {
      try {
        console.log("[GET USER]")

        const user = await fetchUser(authToken).catch((fetchError: unknown) => {
          console.error("❌ fetchUser threw an error:", fetchError)

          // Check if it's a network error (not an auth error)
          const isNetworkError =
            fetchError instanceof TypeError ||
            (fetchError instanceof Error &&
              (fetchError.name === "NetworkError" ||
                fetchError.message.includes("fetch") ||
                fetchError.message.includes("Failed to fetch")))

          if (isNetworkError) {
            console.log("🌐 Network error detected, not logging out")
            // Return undefined to indicate server issue, not auth failure
            return undefined
          }

          env.NEXT_PUBLIC_DEV_ENV === "true" && alert("Auth Error. Seek Support")
          // Return null only for actual auth errors
          return null
        })

        console.log("[FETCHED USER]", user)

        if (user === undefined) {
          // Server is down or network issue - don't logout, just redirect
          env.NEXT_PUBLIC_DEV_ENV === "true" &&
            alert("Do not move or touch the screen.1 Call Renato")
          router.push(env.NEXT_PUBLIC_LANDING_URL)
          return
        }

        if (user === null) {
          // Actual auth failure - logout
          env.NEXT_PUBLIC_DEV_ENV === "true" &&
            alert("Do not move or touch the screen.2 Call Renato")
          setProfile(null)
          setAuthToken(null)
          setIsAuthenticated(false)
          return
        }

        setProfile(user)
        setAuthToken(authToken)
        return user
      } catch (e) {
        console.error("❌ Error in getUser initialization:", e)
        env.NEXT_PUBLIC_DEV_ENV === "true" && alert("Do not move or touch the screen.6 Call Renato")
        setProfile(null)
        setAuthToken(null)
        setIsAuthenticating(false)
      }
    },
    [router, setAuthToken, setProfile]
  )

  useEffect(() => {
    setIsAuthenticating(true)

    const initialize = async () => {
      const params = new URLSearchParams(window.location.search)
      const auth_token = authToken ?? accessToken

      if (!auth_token) {
        setIsAuthenticating(false)
        return
      }

      try {
        const user = await getUser(auth_token)
        console.log("user2", user)
        // Only clean URL if access_token exists in URL to avoid unnecessary navigation
        console.log("BUG: 1", accessToken)
        if (accessToken) {
          console.log("BUG: 2")
          const newUrl = new URL(window.location.href)
          console.log("BUG: 3")
          newUrl.searchParams.delete("access_token")
          console.log("BUG: 4")
          window.history.replaceState({}, document.title, newUrl.toString())
          console.log("BUG: 5")
        }

        setIsAuthenticated(true)
      } catch (e) {
        console.error("❌ Error in auth initialization:", e)

        env.NEXT_PUBLIC_DEV_ENV === "true" && alert("Do not move or touch the screen.3 Call Renato")
        setProfile(null)
        setAuthToken(null)
        params.delete("access_token")
      } finally {
        setIsAuthenticating(false)
      }
    }

    void initialize()
  }, [accessToken, authToken, getUser, setAuthToken, setProfile])

  const login = (connection?: string) => {
    const width = 500
    const height = 600
    const left = (window.screen.width - width) / 2
    const top = (window.screen.height - height) / 2

    const popupUrl = `${window.location.origin}/popup${connection ? `?connection=${connection}` : ""}`

    window.open(popupUrl, "windowPopup", `width=${width},height=${height},left=${left},top=${top}`)

    setIsAuthenticating(true)

    const handleStorageEvent = (e: StorageEvent) => {
      if (e.key === "access_token") {
        const newAccessToken = e.newValue

        if (!newAccessToken) return

        try {
          localStorage.removeItem("access_token")
          router.push(`${window.location.origin}?access_token=${newAccessToken}`)
          setIsAuthenticated(true)
        } catch (e) {
          console.log("Storage event error:", e)
        } finally {
          setIsAuthenticating(false)
        }

        window.removeEventListener("storage", handleStorageEvent)
      }
    }

    window.addEventListener("storage", handleStorageEvent)
  }

  const logout = async () => {
    setIsLoggingOut(true)
    setProfile(null)
    setAuthToken(null)
    resetAccountStore()
    setIsAuthenticated(false)

    await logoutPrivy()

    if (env.NEXT_PUBLIC_DEV_ENV !== "true" && env.NEXT_PUBLIC_QA_TESTING !== "true") {
      router.push(env.NEXT_PUBLIC_LANDING_URL + "?logout=true")
    } else {
      router.push(env.NEXT_PUBLIC_APP_URL)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticating,
        isAuthenticated,
        isLoggingOut,
        webAuth,
        login,
        logout,
        loginPrivy,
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
