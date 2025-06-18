import { cookies } from "next/headers"

import HomePageClient from "./page.client"

async function HomePage() {
  const cookieStore = await cookies()
  const referralCode = cookieStore.get("referral_code")?.value

  return <HomePageClient referralCode={referralCode} />
}

export default HomePage
