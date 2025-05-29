import React from "react"

const TermsPage = () => {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-bold">Terms of Service</h1>

      <p>
        Welcome to <strong>Shotgun.fun</strong>. By accessing or using our website,{" "}
        <a href="https://www.shotgun.fun">www.shotgun.fun</a>, you agree to these Terms and
        Conditions. Please read them carefully.
      </p>

      <div>
        <h2 className="mb-2 text-base font-semibold">1. Use of the Website</h2>
        <p>By using this website, you agree to:</p>
        <ul>
          <li>Use the website only for lawful purposes.</li>
          <li>
            {`Not engage in any activity that could damage the website or interfere with others' use
            of the site.`}
          </li>
          <li>Not attempt to gain unauthorized access to any part of the site.</li>
        </ul>
        <p>We reserve the right to modify or discontinue the website at any time without notice.</p>
      </div>
      <div>
        <h2 className="mb-2 text-base font-semibold">2. Intellectual Property</h2>
        <p>
          All content on this website, including text, images, logos, and designs, is the property
          of <strong>Shotgun.fun</strong> unless otherwise stated. You may not use, copy, or
          distribute any of this content without our written permission.
        </p>
      </div>
      <div>
        <h2 className="mb-2 text-base font-semibold">3. Limitation of Liability</h2>
        <p>
          <strong>Shotgun.fun</strong> is not liable for any damages resulting from the use of our
          website, including but not limited to:
        </p>
        <ul>
          <li>Loss of data</li>
          <li>Business interruptions</li>
          <li>Viruses or other harmful software</li>
        </ul>
      </div>
    </div>
  )
}

export default TermsPage
