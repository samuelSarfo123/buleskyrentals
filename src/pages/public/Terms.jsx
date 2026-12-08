import React from "react"
import PublicPages from "./PublicPages"

export default function Terms() {
  return (
    <PublicPages eyebrow="TERMS" title="Terms of service"
      intro="The conditions for using BlueSky Rentals.">
      <div className="bluesky-info__notice" role="note">Draft — complete and verify these terms before publishing. Last updated: [DATE].</div>
      <section className="bluesky-info__card">
        <h2>About these terms</h2>
        <p>These terms concern BlueSky Rentals, operated by [LEGAL NAME AND ADDRESS]. [DEFINE ELIGIBILITY, MINIMUM AGE, AND HOW USERS ACCEPT THESE TERMS.]</p>
        <h2>Accounts and responsible use</h2>
        <p>Provide accurate information, protect your sign-in details, and use the service lawfully. Do not submit fraudulent listings, impersonate others, harass users, or attempt unauthorized access.</p>
        <h2>Listings and reservations</h2>
        <p>Review the listing details and house rules before requesting a reservation. [DEFINE THE PLATFORM’S ROLE, HOST RESPONSIBILITIES, WHEN A BOOKING IS CONFIRMED, AND WHICH PARTIES ENTER THE RENTAL AGREEMENT.]</p>
        <h2>Prices, payments, and cancellations</h2>
        <p>[DESCRIBE ACTUAL PAYMENT PROCESSING, FEES, TAXES, CANCELLATION POLICIES, REFUNDS, AND DISPUTE HANDLING. DO NOT CLAIM PAYMENTS ARE PROCESSED UNTIL THE INTEGRATION IS VERIFIED.]</p>
        <h2>Reviews and messages</h2>
        <p>Keep reviews and messages relevant and respectful. [DEFINE CONTENT PERMISSIONS, MODERATION, REPORTING, AND ANY CONTENT REMOVAL PROCESS.]</p>
        <h2>Service changes and account restrictions</h2>
        <p>[DESCRIBE ACTUAL SUSPENSION, TERMINATION, NOTICE, AND APPEAL PROCEDURES.]</p>
        <h2>Legal terms</h2>
        <p>[ADD APPROPRIATE LIABILITY TERMS, MANDATORY CONSUMER RIGHTS, GOVERNING LAW, AND DISPUTE PROCEDURES FOR THE BUSINESS AND ITS USERS.]</p>
        <h2>Contact</h2>
        <p>Questions about these terms? Email <a href="mailto:blueskyrentals@gmail.com">blueskyrentals@gmail.com</a>.</p>
      </section>
    </PublicPages>

  )
}