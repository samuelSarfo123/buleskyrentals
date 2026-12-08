import React from "react";
import PublicPages from "./PublicPages";

export default function Privacy() {
  return (
    <PublicPages eyebrow="PRIVACY" title="Privacy policy"
      intro="How information is handled when you use BlueSky Rentals.">
      <div className="bluesky-info__notice" role="note">Draft — complete and verify this policy before publishing. Last updated: [DATE].</div>
      <section className="bluesky-info__card">
        <h2>Who operates this service</h2>
        <p>BlueSky Rentals is operated by [LEGAL NAME AND BUSINESS ADDRESS]. Contact: blueskyrentals@gmail.com.</p>
        <h2>Information used by the service</h2>
        <p>The app uses account information, property listings, reservation details, messages, and reviews to provide its features. [CONFIRM THE EXACT DATA COLLECTED, INCLUDING LOGS, LOCATION, PAYMENT DATA, AND ANY ANALYTICS.]</p>
        <h2>Why information is used</h2>
        <p>Information supports account access, property management, reservations, guest-host communication, and reviews. [ADD ANY OTHER PURPOSES AND THE APPLICABLE LEGAL BASES.]</p>
        <h2>Sharing and service providers</h2>
        <p>The app uses Supabase for backend services. [DESCRIBE INFORMATION VISIBLE TO HOSTS, GUESTS, OR THE PUBLIC; ALL OTHER PROVIDERS; AND ANY INTERNATIONAL TRANSFERS.]</p>
        <h2>Browser storage and cookies</h2>
        <p>The app stores saved favorites in browser local storage. [VERIFY AUTHENTICATION STORAGE, COOKIES, ANALYTICS, AND ANY CONSENT CONTROLS.]</p>
        <h2>Retention and your choices</h2>
        <p>[STATE ACTUAL RETENTION PERIODS, ACCOUNT DELETION PROCESS, APPLICABLE PRIVACY RIGHTS, AND HOW REQUESTS ARE HANDLED.] Email blueskyrentals@gmail.com with privacy questions.</p>
        <h2>Other required details</h2>
        <p>[ADD APPLICABLE INFORMATION ABOUT CHILDREN, SECURITY PRACTICES, COMPLAINT RIGHTS, AND HOW POLICY CHANGES ARE COMMUNICATED.]</p>
      </section>
    </PublicPages>
  );
}
