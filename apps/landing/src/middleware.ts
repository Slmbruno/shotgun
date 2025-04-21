import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

import { env } from "./env"

export function middleware(req: NextRequest) {
  if (env.NODE_ENV === "development") {
    return NextResponse.next()
  }

  return validateAuth(req)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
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

  if (!username || !password || !env.AUTH_USERNAME.split(",").includes(username)) {
    return auth401Response()
  }

  return validateUser(username, password)
}

function validateUser(username: string, password: string): NextResponse | null {
  const index = env.AUTH_USERNAME.split(",").indexOf(username)

  if (index === -1) {
    return auth401Response()
  }

  const userPassword = env.AUTH_PASSWORD.split(",")[index]

  if (password !== userPassword) {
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
