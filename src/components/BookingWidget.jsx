import React, { useState } from "react";
import DatePicker from "react-datepicker";
import { supabase } from "../config/supabaseClient"; 

export default function BookingWidget({ 
  propertyId, 
  price, 
  checkIn, 
  checkOut, 
  onDateSelect, 
  onReserve,
  onSuccess 
}) {
  const [editingDate, setEditingDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const diffTime = Math.abs(checkOut - checkIn);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const nights = calculateNights();
  const totalPrice = nights * price;

  const handleCardDateChange = (date) => {
    if (editingDate === "checkin") {
      const nextCheckout = checkOut && date && date >= checkOut ? null : checkOut;
      onDateSelect(date, nextCheckout);
    } else if (editingDate === "checkout") {
      if (checkIn && date && date > checkIn) {
        onDateSelect(checkIn, date);
      }
    }
    setEditingDate(null);
  };

  const handleReserve = async () => {
    // If a custom onReserve function (like Stripe checkout) is passed from parent, use it:
    if (!propertyId || propertyId === "null" || propertyId === "undefined") {
    setErrorMsg("Error: Property ID is missing. Cannot create reservation.");
    console.error("Missing propertyId prop in BookingWidget:", { propertyId });
    return;
  }
    if (onReserve) {
      return onReserve();
    }

    // Default Supabase direct insert fallback:
    setErrorMsg("");
    setLoading(true);

    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError || !user) {
        setErrorMsg("Please log in to make a reservation.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("bookings")
        .insert([
          {
            property_id: String(propertyId).trim(), // FIXED syntax error here
            user_id: user.id,
            host_id: propertyHostId || null,
            check_in: checkIn.toISOString().split("T")[0],
            check_out: checkOut.toISOString().split("T")[0],
            total_price: Number(totalPrice),
            status: "pending"
          }
        ])
        .select();

      if (error) throw error;

      alert("Reservation successful!");
      if (onSuccess) onSuccess(data);

    } catch (error) {
      setErrorMsg(error.message || "Failed to create reservation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="booking-card">
      <h2>
        ${price}
        <span> / night</span>
      </h2>

      <div className="booking-date-inputs">
        <button
          type="button"
          aria-expanded={editingDate === "checkin"}
          onClick={() =>
            setEditingDate(editingDate === "checkin" ? null : "checkin")
          }
        >
          <strong>CHECK-IN</strong>
          <span>{checkIn ? checkIn.toLocaleDateString() : "Add date"}</span>
        </button>

        <button
          type="button"
          aria-expanded={editingDate === "checkout"}
          onClick={() =>
            setEditingDate(editingDate === "checkout" ? null : "checkout")
          }
        >
          <strong>CHECKOUT</strong>
        <span>{checkOut ? checkOut.toLocaleDateString() : "Add date"}</span>
      </button>
      </div>

      {editingDate && (
        <div className="booking-date-editor">
          <DatePicker
            selected={editingDate === "checkin" ? checkIn : checkOut}
            onChange={handleCardDateChange}
            minDate={
              editingDate === "checkout" && checkIn
                ? new Date(checkIn.getTime() + 86400000)
                : new Date()
            }
            inline
          />
        </div>
      )}
     
    {checkIn && checkOut && nights > 0 && (
  <div className="booking-price-summary">
    <div className="booking-price-row">
      <span>
        ${price} × {nights} {nights === 1 ? "night" : "nights"}
      </span>
      <span>${totalPrice}</span>
    </div>

    <div className="booking-price-total">
      <span>Total</span>
      <span>${totalPrice}</span>
    </div>
  </div>
)}

{errorMsg && (
  <p className="booking-error" role="alert">
    {errorMsg}
  </p>
)}

<button
  type="button"
  className="reserve-button"
  disabled={!checkIn || !checkOut || loading}
  onClick={handleReserve}
>
  {loading ? "Processing..." : "Reserve"}
</button>

<p className="booking-charge-note">You won't be charged yet.</p>

    </aside>
  );
}