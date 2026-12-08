import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../config/supabaseClient";


// Initialize Supabase client using environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;



export default function UserDashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("upcoming"); // 'upcoming' | 'past'

  useEffect(() => {
    async function fetchUserBookings() {
      setLoading(true);
      setError(null);

      try {
        // Query all completed bookings ordered by check-in date
        const { data, error: supabaseError } = await supabase
          .from("bookings")
          .select("*")
          .order("check_in", { ascending: true });

        if (supabaseError) throw supabaseError;
        setBookings(data || []);
      } catch (err) {
        console.error("Error fetching bookings:", err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchUserBookings();
  }, []);

  // Separate bookings into Upcoming vs Past based on today's date
  const todayStr = new Date().toISOString().split("T")[0];

  const upcomingBookings = bookings.filter(
    (b) => !b.check_out || b.check_out >= todayStr
  );
  
  const pastBookings = bookings.filter(
    (b) => b.check_out && b.check_out < todayStr
  );

  const displayedBookings = activeTab === "upcoming" ? upcomingBookings : pastBookings;

  if (loading) {
    return (
      <div className="dashboard-container loading">
        <h2>Loading your bookings...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container error">
        <h2>Unable to load bookings</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    
    
    <div className="dashboard-container">
       
      <header className="dashboard-header">
        <h1>My Bookings</h1>
        <p>Manage and view your upcoming stays and reservation history.</p>
      </header>

      {/* Navigation Tabs */}
      <div className="dashboard-tabs">
        <button
          className={`tab-button ${activeTab === "upcoming" ? "active" : ""}`}
          onClick={() => setActiveTab("upcoming")}
        >
          Upcoming Stays ({upcomingBookings.length})
        </button>
        <button
          className={`tab-button ${activeTab === "past" ? "active" : ""}`}
          onClick={() => setActiveTab("past")}
        >
          Past Stays ({pastBookings.length})
        </button>
      </div>

      {/* Bookings List */}
      {displayedBookings.length === 0 ? (
        <div className="empty-bookings">
          <h3>No {activeTab} bookings found.</h3>
          <p>Ready for your next adventure?</p>
          <Link to="/" className="link-button">
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="bookings-grid">
          {displayedBookings.map((booking) => (
            <div key={booking.id || booking.stripe_session_id} className="booking-card">
              <div className="booking-card-header">
                <h3>{booking.property_name || "Rental Stay"}</h3>
                <span className={`status-badge ${booking.payment_status}`}>
                  {booking.payment_status || "confirmed"}
                </span>
              </div>

              <div className="booking-card-body">
                <div className="booking-detail">
                  <span className="label">Dates:</span>
                  <span className="value">
                    {booking.check_in} &rarr; {booking.check_out}
                  </span>
                </div>

                <div className="booking-detail">
                  <span className="label">Duration:</span>
                  <span className="value">
                    {booking.nights} {booking.nights === 1 ? "night" : "nights"}
                  </span>
                </div>

                <div className="booking-detail">
                  <span className="label">Total Paid:</span>
                  <span className="value price">${booking.total_price}</span>
                </div>
              </div>

              <div className="booking-card-footer">
                <Link
                  to={`/properties/${booking.property_id}`}
                  className="secondary-button"
                >
                  View Property Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
       
    </div>
   
   

  );
}