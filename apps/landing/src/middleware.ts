import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

import { env } from "./env"

const API_URL = env.NEXT_PUBLIC_API_URL
const ALPHA_CODE = env.NEXT_PUBLIC_ALPHA_CODE

const REFERRAL_COOKIE_MAX_AGE = 30 * 24 * 60 * 60 // 30 days in seconds

export async function middleware(req: NextRequest) {
  const url = req.nextUrl.clone()

  const pathname = url.pathname

  const currReferralCookie = req.cookies.get("referral_code")

  if (pathname.startsWith("/waitlist") && currReferralCookie?.value === ALPHA_CODE) {
    const redirectUrl = new URL("/", url)

    return NextResponse.redirect(redirectUrl)
  }

  if (pathname.startsWith("/@")) {
    const code = pathname.slice(2)
    const redirectUrl = new URL("/", url)

    if (code) {
      const isValidCode = await isValidReferralCode(code)

      if (!isValidCode) {
        return NextResponse.redirect(redirectUrl)
      }

      if (!currReferralCookie) {
        redirectUrl.searchParams.set("referral_code", code)
      }
    }

    return NextResponse.redirect(redirectUrl)
  }

  const referralCode = url.searchParams.get("referral_code")

  if (referralCode) {
    const isValidCode = await isValidReferralCode(referralCode)

    url.searchParams.delete("referral_code")

    if (!isValidCode) {
      return NextResponse.redirect(url)
    }
    const res = NextResponse.redirect(url)

    if (!currReferralCookie) {
      res.cookies.set("referral_code", referralCode, { maxAge: REFERRAL_COOKIE_MAX_AGE })
    }

    return res
  }
}

async function isValidReferralCode(code: string) {
  if (code === ALPHA_CODE) return true

  try {
    const res = await fetch(`${API_URL}/affiliates/code/${code}/exists`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!res.ok) return false

    const data = (await res.json()) as { success: boolean }

    return data.success
  } catch {
    return false
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - public files (images, etc)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
}
