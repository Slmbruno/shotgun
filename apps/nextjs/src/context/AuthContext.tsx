import React, { createContext, ReactNode, useContext, useEffect } from "react"
import * as auth0 from "auth0-js"
import { toast } from "sonner"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"

export type UserProfile = {
  _id: string
  email: string
  name: string
  profile_pic: string
  created_at: number
  last_logged_at: number
}

interface AuthContextType {
  login: () => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

interface AuthProviderProps {
  children: ReactNode
}

const webAuth = new auth0.WebAuth({
  responseType: "code",
  scope: "openid profile email",
  domain: String(env.NEXT_PUBLIC_AUTH0_DOMAIN),
  clientID: String(env.NEXT_PUBLIC_AUTH0_CLIENT_ID),
  redirectUri: String(env.NEXT_PUBLIC_AUTH0_CALLBACK_URL),
})

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const profile = useAccountStore((s) => s.profile)
  const authToken = useAccountStore((s) => s.authToken)

  const { setProfile, setAuthToken } = useAccountStore((s) => s.actions)

  const login = () => {
    webAuth.authorize({
      audience: String(env.NEXT_PUBLIC_AUTH0_AUDIENCE),
      state: JSON.stringify({ origin: window.location.origin }),
    })
  }

  const logout = () => {
    setProfile(null)
    setAuthToken(null)
  }

  useEffect(() => {
    const getUser = async () => {
      const params = new URLSearchParams(window.location.search)
      const accessToken = authToken ?? params.get("access_token")

      if (!accessToken) return

      try {
        const user = await fetchUser(accessToken, profile, logout)

        if (!user) {
          setProfile(null)
          return
        }

        setProfile(user)
        setAuthToken(accessToken)

        const newUrl = new URL(window.location.href)
        newUrl.searchParams.delete("access_token")
        window.history.replaceState({}, document.title, newUrl.toString())
      } catch (e) {
        console.log(e)
      }
    }

    void getUser()
  }, [authToken])

  return <AuthContext.Provider value={{ login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }

  return context
}

async function fetchUser(
  accessToken: string,
  profile: UserProfile | null,
  logout: () => void
): Promise<UserProfile | null> {
  const url = new URL(`${env.NEXT_PUBLIC_SHOTGUN_API_PATH}/users/me`)

  const res = await fetch(url.toString(), {
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  })

  if (res.status === 401) {
    toast.info(
      `${profile?.name}'s session with mail ${profile?.email} has expired. Please login again`,
      { duration: 5000 }
    )
    logout()
  }

  return await handleApiResponse(res)
}
