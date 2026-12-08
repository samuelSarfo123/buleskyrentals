import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaCalendarAlt, FaMapMarkerAlt, FaKey, FaBed } from "react-icons/fa";
import { supabase } from "../../config/supabaseClient"; 

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;


export default function MyTrips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTrips() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("bookings")
          .select("*")
          .order("check_in", { ascending: true });

        if (error) throw error;
        setTrips(data || []);
      } catch (err) {
        console.error("Error loading trips:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchTrips();
  }, []);

  const todayStr = new Date().toISOString().split("T")[0];
  const upcomingTrips = trips.filter((t) => !t.check_out || t.check_out >= todayStr);
  const pastTrips = trips.filter((t) => t.check_out && t.check_out < todayStr);

  if (loading) {
    return (
      <div className="trips-container loading">
        <h2>Loading your trip itineraries...</h2>
      </div>
    );
  }

  return (
     
            
    <div className="trips-container">
        
      <header className="trips-header">
        <h1>My Trips</h1>
        <p>View check-in details, itineraries, and reservation info.</p>
      </header>

      {/* Upcoming Trips Section */}
      <section className="trips-section">
        <h2>Upcoming Adventures</h2>
        {upcomingTrips.length === 0 ? (
          <div className="no-trips-card">
            <p>No upcoming trips booked yet.</p>
            <Link to="/" className="link-button">Find a place to stay</Link>
          </div>
        ) : (
          <div className="trips-list">
            {upcomingTrips.map((trip) => (
              <div key={trip.id || trip.stripe_session_id} className="trip-card">
                <div className="trip-card-header">
                  <h3>{trip.property_name || "Rental Property"}</h3>
                  <span className="status-badge active">Confirmed</span>
                </div>

                <div className="trip-details-grid">
                  <div className="trip-detail-item">
                    <FaCalendarAlt className="trip-icon" />
                    <div>
                      <strong>Dates</strong>
                      <p>{trip.check_in} to {trip.check_out} ({trip.nights} nights)</p>
                    </div>
                  </div>

                  <div className="trip-detail-item">
                    <FaKey className="trip-icon" />
                    <div>
                      <strong>Check-in Info</strong>
                      <p>Self check-in with keypad / lockbox after 3:00 PM</p>
                    </div>
                  </div>

                  <div className="trip-detail-item">
                    <FaBed className="trip-icon" />
                    <div>
                      <strong>Total Paid</strong>
                      <p>${trip.total_price}</p>
                    </div>
                  </div>
                </div>

                <div className="trip-card-actions">
                  <Link to={`/properties/${trip.property_id}`} className="primary-button">
                    View Property & Directions
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Past Trips Section */}
      {pastTrips.length > 0 && (
        <section className="trips-section past">
          <h2>Where You've Been</h2>
          <div className="trips-list">
            {pastTrips.map((trip) => (
              <div key={trip.id || trip.stripe_session_id} className="trip-card past-card">
                <h3>{trip.property_name}</h3>
                <p>{trip.check_in} — {trip.check_out}</p>
                <Link to={`/properties/${trip.property_id}`} className="secondary-link">
                  Book Again &rarr;
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
     
    </div>
   
    
  );
}