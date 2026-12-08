import React from "react";
import PublicPages from "./PublicPages";



export default function Contact() {
  return (
    <PublicPages eyebrow="WE’RE HERE TO HELP" title="Let’s talk."
      intro="Have a question about BlueSky Rentals? Get in touch by email.">
      <section className="bluesky-info__card">
        <h2>Email BlueSky Rentals</h2>
        <p>For questions about your account, listings, or using the website, email us with a short description of what you need.</p>
        <a className="bluesky-info__button" href="mailto:blueskyrentals@gmail.com">Email our team</a>
        <p className="bluesky-info__email">blueskyrentals@gmail.com</p>
      </section>
      <div className="bluesky-info__grid">
        <section className="bluesky-info__card">
          <h2>Questions about a property?</h2>
          <p>Open the property listing and choose “Contact Host” to ask about amenities, check-in, house rules, or your stay. Sign in to use messaging.</p>
        </section>
        <section className="bluesky-info__card">
          <h2>Help us find your request</h2>
          <p>Include the property name or booking reference when relevant. Never send passwords or full payment-card details by email.</p>
        </section>
      </div>
    </PublicPages>
  );
}