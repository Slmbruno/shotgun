import { NextResponse, type NextRequest } from 'next/server'
import areCredentialsValid from './api/auth/logins'

// by default auth is not required unless explicitly set to "true"
const requireAuth = process.env.REQUIRE_AUTH === 'true'

export async function middleware(req: NextRequest) {
  const response = NextResponse.next()

  if (!requireAuth) {
    return response
  }

  const url = req.nextUrl
  const basicAuth = req.headers.get('authorization')

  if (areCredentialsValid(basicAuth)) {
    return response
  }

  const authURL = new URL(url, req.url)

  return NextResponse.rewrite(authURL)
}

export const config = {
  matcher: ['/:path*'],
}
