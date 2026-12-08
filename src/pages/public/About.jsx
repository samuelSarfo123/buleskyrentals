import React from "react"
import PublicPages from "./PublicPages"
import { Link } from "react-router-dom"
export default function About() {
    return (
    <PublicPages eyebrow="ABOUT BLUESKY" title="A place for your next getaway."
      intro="BlueSky Rentals helps guests explore places to stay and connect with the people who host them.">
      <section className="bluesky-info__card">
        <h2>Find a stay that fits your plans</h2>
        <p>Browse destinations, explore property photos and amenities, and read guest reviews before choosing your stay.</p>
      </section>
      <div className="bluesky-info__grid">
        <section className="bluesky-info__card">
          <h2>For guests</h2>
          <p>Save your favorite properties, ask the host questions, and keep track of your trips from your account.</p>
          <Link className="bluesky-info__link" to="/">Explore places to stay →</Link>
        </section>
        <section className="bluesky-info__card">
          <h2>For hosts</h2>
          <p>Manage your listings, guest conversations, and reservation requests from the host workspace.</p>
          <Link className="bluesky-info__link" to="/contact">Ask us a question →</Link>
        </section>
      </div>
       
    </PublicPages>
    
  );
}



