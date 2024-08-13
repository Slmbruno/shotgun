import { NextResponse, type NextRequest } from 'next/server'
import areCredentialsValid from './app/auth/logins'

// by default auth is not required unless explicitly set to "true"
const requireAuth = process.env.REQUIRE_AUTH === 'true'

export function middleware(req: NextRequest) {
  const { pathname, origin } = req.nextUrl

  const response = NextResponse.next()

  if (!requireAuth || process.env.NODE_ENV == 'development' || /\.(svg|ico|png)$/.test(pathname)) {
    return response
  }

  const url = req.nextUrl
  const basicAuth = req.headers.get('authorization')
  const isAlphaServer = origin.includes('alpha.pulsar.finance')

  if (areCredentialsValid(basicAuth, isAlphaServer)) {
    return response
  }

  const authURL = new URL(url, req.url)

  return NextResponse.rewrite(authURL)
}

export const config = {
  matcher: ['/:path*'],
}
