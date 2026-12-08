import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../config/supabaseClient";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUserBookings() {
      setLoading(true);
      setError(null);

      try {
        // 1. Get currently authenticated user
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          setError("Please log in to view your bookings.");
          setLoading(false);
          return;
        }

        // 2. Query 'bookings' table for this user's reservations
        // Optional: Include properties(*) join in case property info is nested
        const { data, error: bookingsError } = await supabase
          .from("bookings")
          .select("*, properties(*)")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (bookingsError) throw bookingsError;

        setBookings(data || []);
      } catch (err) {
        console.error("Error loading bookings:", err);
        setError(err.message || "Failed to load bookings.");
      } finally {
        setLoading(false);
      }
    }

    fetchUserBookings();
  }, []);

  if (loading) {
    return (
      <div className="bookings-container loading">
        <h2>Loading your bookings...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bookings-container error">
        <h2>{error}</h2>
        <Link to="/" className="link-button">Explore Stays</Link>
      </div>
    );
  }

  return (
    <div className="bookings-container" style={{ padding: "2rem", maxWidth: "1000px", margin: "0 auto" }}>
      <header className="bookings-header" style={{ marginBottom: "2rem" }}>
        <h1>My Bookings</h1>
        <p>Manage and view your upcoming and past reservations.</p>
      </header>

      {bookings.length === 0 ? (
        <div className="empty-bookings" style={{ textAlign: "center", padding: "3rem 0" }}>
          <h3>No bookings found</h3>
          <p>You haven't made any reservations yet.</p>
          <Link to="/" className="link-button" style={{ display: "inline-block", marginTop: "1rem" }}>
            Explore Stays
          </Link>
        </div>
      ) : (
        <div className="bookings-grid" style={{ display: "grid", gap: "1.5rem" }}>
          {bookings.map((booking) => {
            // Extract target property ID safely across all possible column names
            const rawPropertyId = 
              booking.property_id || 
              booking.propertyId || 
              (booking.properties && booking.properties.id);

            const validPropertyId = 
              rawPropertyId && String(rawPropertyId) !== "null" && String(rawPropertyId) !== "undefined"
                ? String(rawPropertyId).trim()
                : null;

            return (
              <div 
                key={booking.id} 
                className="booking-card-item"
                style={{ 
                  border: "1px solid #e0e0e0", 
                  borderRadius: "12px", 
                  padding: "1.5rem",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3>Reservation #{booking.id}</h3>
                  <span 
                    style={{ 
                      textTransform: "capitalize", 
                      padding: "4px 12px", 
                      borderRadius: "12px", 
                      backgroundColor: booking.status === "confirmed" ? "#e6f4ea" : "#fff3e0",
                      color: booking.status === "confirmed" ? "#137333" : "#b06000",
                      fontWeight: "bold",
                      fontSize: "14px"
                    }}
                  >
                    {booking.status || "pending"}
                  </span>
                </div>

                <div style={{ margin: "1rem 0", color: "#555" }}>
                  <p><strong>Check-in:</strong> {booking.check_in}</p>
                  <p><strong>Check-out:</strong> {booking.check_out}</p>
                  <p><strong>Total:</strong> ${booking.total_price}</p>
                </div>

                {validPropertyId ? (
                  <Link 
                    to={`/property/${validPropertyId}`}
                    className="btn-view-details"
                    style={{
                      display: "inline-block",
                      padding: "8px 16px",
                      backgroundColor: "#0071c2",
                      color: "#fff",
                      borderRadius: "6px",
                      textDecoration: "none",
                      fontWeight: "500"
                    }}
                  >
                    View Property Details
                  </Link>
                ) : (
                  <span style={{ color: "#999", fontSize: "14px" }}>
                    Property details unavailable (ID: null)
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}