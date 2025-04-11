import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

import { env } from "./env"

export function middleware(req: NextRequest) {
  const authResponse = validateAuth(req)

  if (authResponse) return authResponse

  const url = req.nextUrl.clone()

  if (url.pathname === "/") {
    url.pathname = "/perps"
    return NextResponse.redirect(url)
  }

  const referralCode = url.searchParams.get("referral")
  const currReferralCookie = req.cookies.get("referral")

  if (referralCode && !currReferralCookie) {
    const res = NextResponse.redirect(url)
    url.searchParams.delete("referral")
    res.cookies.set("referral", referralCode, { maxAge: 30 * 24 * 60 * 60 })
    return res
  }

  return NextResponse.next()
}

function validateAuth(req: NextRequest): NextResponse | null {
  const authHeader = req.headers.get("authorization")

  if (!authHeader?.startsWith("Basic ")) {
    return auth401Response()
  }

  const credentials = authHeader.split(" ")[1]

  if (!credentials) {
    return auth401Response()
  }

  const [username, password] = Buffer.from(credentials, "base64").toString().split(":")

  if (username !== env.NEXT_PUBLIC_AUTH_USERNAME || password !== env.NEXT_PUBLIC_AUTH_PASSWORD) {
    return auth401Response()
  }

  return null
}

function auth401Response() {
  return new NextResponse(null, {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Shotgun"',
    },
  })
}
