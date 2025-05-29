import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone()

  const referralCode = url.searchParams.get("referral_code")
  const currReferralCookie = req.cookies.get("referral_code")

  if (referralCode) {
    url.searchParams.delete("referral_code")

    const res = NextResponse.redirect(url)

    if (!currReferralCookie) {
      res.cookies.set("referral_code", referralCode, { maxAge: 30 * 24 * 60 * 60 })
    }

    return res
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
