import React from "react"

const PrivacyPage = () => {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-bold">Privacy Policy</h1>

      <p>
        At <strong>Shotgun.fun</strong>, we respect your privacy and are committed to protecting
        your personal information. This Privacy Policy outlines what information we collect and how
        we handle it.
      </p>
      <div>
        <h2 className="mb-2 text-base font-semibold">1. Information We Collect</h2>
        <p>
          <strong>Shotgun.fun</strong> does not collect or store any sensitive user information such
          as:
        </p>
        <ul>
          <li>IP addresses</li>
          <li>Browser details</li>
          <li>Location data</li>
          <li>Email addresses</li>
        </ul>
        <p>
          We aim to provide a service that respects your privacy, and we do not track or store any
          personally identifiable information.
        </p>
      </div>
      <div>
        <h2 className="mb-2 text-base font-semibold">2. Data Security</h2>
        <p>
          While we do not collect sensitive user information, we still take security seriously. Our
          website is designed with security features to protect the platform from potential threats.
          However, no online platform is completely immune to risks, so we encourage users to ensure
          their own security while browsing.
        </p>
      </div>

      <div>
        <h2 className="mb-2 text-base font-semibold">3. Your Rights</h2>
        <p>
          Since we do not collect any personal information, there is no user data to access, modify,
          or delete. You have complete privacy when using our services.
        </p>
      </div>

      <div>
        <h2 className="mb-2 text-base font-semibold">4. Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy from time to time. Any changes will be posted on this
          page, and the effective date will be updated.
        </p>
      </div>
    </div>
  )
}

export default PrivacyPage
