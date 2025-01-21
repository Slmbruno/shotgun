import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone()

  const referralCode = url.searchParams.get("referral")

  const currReferralCookie = req.cookies.get("referral")

  // Check if the request path is "/"
  if (url.pathname === "/") {
    url.pathname = "/traders" // Redirect to "/traders"
    return NextResponse.redirect(url)
  }

  if (referralCode && !currReferralCookie) {
    const res = NextResponse.redirect(url)

    url.searchParams.delete("referral")

    res.cookies.set("referral", referralCode, { maxAge: 30 * 24 * 60 * 60 })

    return res
  }

  return NextResponse.next()
}
