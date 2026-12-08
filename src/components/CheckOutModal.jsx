import React, { useState } from "react";
import { CreditCard, Wallet, Home, CheckCircle2, X } from "lucide-react";

export default function CheckoutModal({
  isOpen,
  onClose,
  property,
  checkIn,
  checkOut,
  nights,
  totalPrice,
  onConfirmBooking,
  isSubmitting,
}) {
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardDetails, setCardDetails] = useState({
    name: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirmBooking(paymentMethod);
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "1rem",
      }}
    >
      <div
        style={{
          backgroundColor: "#fff",
          borderRadius: "16px",
          maxWidth: "500px",
          width: "100%",
          padding: "2rem",
          boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
          position: "relative",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        <button
          onClick={onClose}
          disabled={isSubmitting}
          style={{
            position: "absolute",
            top: "1.2rem",
            right: "1.2rem",
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#666",
          }}
        >
          <X size={24} />
        </button>

        <h2 style={{ marginTop: 0, marginBottom: "0.5rem", fontSize: "1.5rem" }}>
          Confirm & Pay
        </h2>
        <p style={{ color: "#666", fontSize: "14px", marginBottom: "1.5rem" }}>
          {property?.name || property?.title}
        </p>

        {/* Stay Summary Box */}
        <div
          style={{
            backgroundColor: "#f9f9f9",
            padding: "1rem",
            borderRadius: "12px",
            marginBottom: "1.5rem",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <span>Check-in:</span>
            <strong>{checkIn?.toLocaleDateString()}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <span>Check-out:</span>
            <strong>{checkOut?.toLocaleDateString()}</strong>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "1px solid #e0e0e0",
              paddingTop: "0.5rem",
              fontWeight: "bold",
            }}
          >
            <span>Total ({nights} nights):</span>
            <span style={{ color: "#0071c2", fontSize: "1.1rem" }}>${totalPrice}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <h3 style={{ fontSize: "1.1rem", marginBottom: "0.8rem" }}>Select Payment Method</h3>

          {/* Payment Method Selector */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem", marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "12px",
                border: paymentMethod === "card" ? "2px solid #0071c2" : "1px solid #ddd",
                borderRadius: "10px",
                cursor: "pointer",
                backgroundColor: paymentMethod === "card" ? "#f0f7fc" : "#fff",
              }}
            >
              <input
                type="radio"
                name="payment"
                value="card"
                checked={paymentMethod === "card"}
                onChange={() => setPaymentMethod("card")}
              />
              <CreditCard size={20} color="#0071c2" />
              <span style={{ fontWeight: "500" }}>Credit or Debit Card</span>
            </label>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "12px",
                border: paymentMethod === "paypal" ? "2px solid #0071c2" : "1px solid #ddd",
                borderRadius: "10px",
                cursor: "pointer",
                backgroundColor: paymentMethod === "paypal" ? "#f0f7fc" : "#fff",
              }}
            >
              <input
                type="radio"
                name="payment"
                value="paypal"
                checked={paymentMethod === "paypal"}
                onChange={() => setPaymentMethod("paypal")}
              />
              <Wallet size={20} color="#0071c2" />
              <span style={{ fontWeight: "500" }}>PayPal</span>
            </label>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "12px",
                border: paymentMethod === "property" ? "2px solid #0071c2" : "1px solid #ddd",
                borderRadius: "10px",
                cursor: "pointer",
                backgroundColor: paymentMethod === "property" ? "#f0f7fc" : "#fff",
              }}
            >
              <input
                type="radio"
                name="payment"
                value="property"
                checked={paymentMethod === "property"}
                onChange={() => setPaymentMethod("property")}
              />
              <Home size={20} color="#0071c2" />
              <span style={{ fontWeight: "500" }}>Pay at Property (Check-in)</span>
            </label>
          </div>

          {/* Form Fields for Card option */}
          {paymentMethod === "card" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem", marginBottom: "1.5rem" }}>
              <input
                type="text"
                placeholder="Cardholder Name"
                required
                value={cardDetails.name}
                onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
              />
              <input
                type="text"
                placeholder="Card Number (e.g. 4242 ...)"
                required
                maxLength="19"
                value={cardDetails.cardNumber}
                onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
                style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
              />
              <div style={{ display: "flex", gap: "0.8rem" }}>
                <input
                  type="text"
                  placeholder="MM/YY"
                  required
                  maxLength="5"
                  value={cardDetails.expiry}
                  onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                  style={{ flex: 1, padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
                />
                <input
                  type="password"
                  placeholder="CVV"
                  required
                  maxLength="4"
                  value={cardDetails.cvv}
                  onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                  style={{ flex: 1, padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              width: "100%",
              padding: "14px",
              backgroundColor: isSubmitting ? "#ccc" : "#0071c2",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              fontWeight: "bold",
              fontSize: "16px",
              cursor: isSubmitting ? "not-allowed" : "pointer",
            }}
          >
            {isSubmitting ? "Processing Reservation..." : `Pay $${totalPrice} & Reserve`}
          </button>
        </form>
      </div>
    </div>
  );
}