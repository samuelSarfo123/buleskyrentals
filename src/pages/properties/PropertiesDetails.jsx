import React, { useState, useEffect, useMemo } from "react";
import { Link, useParams, useLocation, useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FaKey, FaCity, FaLaptop } from "react-icons/fa";
import { MessageSquare } from "lucide-react";

import { supabase } from "../../config/supabaseClient";

import PropertiesGallery from "../../components/PropertiesGallery";
import AmenitiesList from "../../components/AmenitiesList";
import BookingWidget from "../../components/BookingWidget";
import PropertyReviews from "../../components/PropertyReviews";
import PropertyMap from "../../components/PropertyMap";
import ContactHostChatModal from "../../components/ContactHostChatModal";
import CheckoutModal from "../../components/CheckOutModal";
import { formatDateRangeText } from "../../components/utils";

export default function PropertiesDetails() {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);

  const [showContactModal, setShowContactModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const search = location.state?.search || "";

useEffect(() => {
  let isMounted = true;

  async function loadPropertyAndUser() {
    const cleanId = String(id ?? "").trim();

    setLoading(true);
    setError(null);
    setProperty(null);
    setCurrentUser(null);

    if (
      !cleanId ||
      cleanId === "null" ||
      cleanId === "undefined"
    ) {
      setError(
        new Error("No valid property ID was provided in the URL.")
      );
      setLoading(false);
      return;
    }

    try {
      const [authResult, propertyResult] = await Promise.all([
        supabase.auth.getUser(),
        supabase
          .from("properties")
          .select("*")
          .eq("id", cleanId)
          .maybeSingle(),
      ]);

      if (!isMounted) return;

      const { data, error: propertyError } = propertyResult;

      if (propertyError) throw propertyError;

      if (!data) {
        throw new Error("Property not found.");
      }

      // Public property details can load without a signed-in user.
      setCurrentUser(authResult.data?.user ?? null);
      setProperty(data);
    } catch (err) {
      if (!isMounted) return;

      console.error("Failed to load property:", err);

      setError(
        err instanceof Error
          ? err
          : new Error(err?.message || "Could not load this property.")
      );
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  }

  loadPropertyAndUser();

  return () => {
    isMounted = false;
  };
}, [id]);


  const galleryImages = useMemo(() => {
    if (!property) return [];
    let rawImages = property.images || property.image_url || property.image;
    if (Array.isArray(rawImages)) return rawImages.filter(Boolean);
    if (typeof rawImages === "string" && rawImages.trim().length > 0) {
      return rawImages.trim().split(/\s+|,/).filter(Boolean);
    }
    return [];
  }, [property]);

  const amenities = useMemo(() => {
    if (!property?.amenities) return [];
    let items = [];
    if (Array.isArray(property.amenities)) {
      items = property.amenities;
    } else if (typeof property.amenities === "string") {
      try {
        const parsed = JSON.parse(property.amenities);
        items = Array.isArray(parsed) ? parsed : [parsed];
      } catch {
        items = property.amenities.split(/,|\n/);
      }
    }
    return items.map((item) => (typeof item === "string" ? item.trim() : item)).filter(Boolean);
  }, [property?.amenities]);

  const nights =
    checkIn && checkOut
      ? Math.ceil(Math.abs(checkOut - checkIn) / (1000 * 60 * 60 * 24))
      : 0;

  const totalPrice = nights * (property?.price || 0);

  const handleOpenContactModal = () => {
    if (!currentUser) {
      alert("Please log in to send or view messages with the host.");
      return;
    }
    setShowContactModal(true);
  };

  const handleOpenCheckoutModal = () => {
    if (!currentUser) {
      alert("Please log in to make a reservation.");
      return;
    }
    if (!checkIn || !checkOut || nights <= 0) {
      alert("Please select valid check-in and check-out dates.");
      return;
    }
    setIsCheckoutOpen(true);
  };

 const handleConfirmBooking = async (paymentMethod) => {
  setIsSubmitting(true);

  try {
    // 1. Clean the property ID
    const cleanPropertyId = String(id).trim();

    // 2. Perform insert and capture inserted row into `insertedBooking`
    const { data: insertedBooking, error: insertError } = await supabase
      .from("bookings")
      .insert([
        {
          property_id: cleanPropertyId, // <-- Fixed: using cleanPropertyId here
          user_id: currentUser.id,
          host_id: property?.host_id || null,
          check_in: checkIn.toISOString().split("T")[0],
          check_out: checkOut.toISOString().split("T")[0],
          total_price: Number(totalPrice),
          status: "pending",
          payment_status: paymentMethod === "property" ? "pending_checkin" : "completed",
        },
      ])
      .select();

    if (insertError) throw insertError;

    // Optional: Use inserted booking data (e.g., logging or passing state to /my-bookings)
    console.log("Booking created:", insertedBooking);

    alert("🎉 Booking confirmed successfully!");
    setIsCheckoutOpen(false);
    navigate("/my-bookings");
  } catch (err) {
    console.error("Booking creation error:", err);
    alert(`Booking failed: ${err.message}`);
  } finally {
    setIsSubmitting(false);
  }
};

if (loading) return (
  <div className="loading">
    <h1>Loading property...</h1>
  </div>
);

if (error) return (
  <div className="error-container">
    <h1>There was an error: {error.message}</h1>
  </div>
);

if (!property) return (
  <div className="not-found-container">
    <h2>Property not found</h2>
    <Link to="/" className="link-button">
      Back to properties
    </Link>
  </div>
);

  return (
    <div className="property-detail-container">
      <Link to="/" className="back-button">
        &larr; <span>Back to HomePage</span>
      </Link>

      <div className="property-detail">
        <PropertiesGallery images={galleryImages} propertyName={property.name || property.title} />

        <div className="property-content">
          <h2>{property.name || property.title}, {property.city} {property.country}</h2>
        </div>

        <div className="property-specs">
          <p>
            <strong>Guests:</strong> {property.guests ?? "N/A"}
          </p>
          <p>
            <strong>Bedrooms:</strong> {property.bedrooms ?? "N/A"}
          </p>
          <p>
            <strong>Bathrooms:</strong>{" "}
            {property.bathrooms ?? property.bathroom ?? "N/A"}
          </p>
        </div>

        <div className="host-check">
          <div className="check-in">
            <div className="icons-check">
              <FaKey />
            </div>
            <div className="check-in-content">
              <h4>Self check-in</h4>
              <span>Check yourself in with the lockbox.</span>
            </div>
          </div>
          <div className="check-in">
            <div className="icons-check">
              <FaCity />
            </div>
            <div className="check-in-content">
              <h4>City view</h4>
              <span>Soak up the view during your stay.</span>
            </div>
          </div>
          <div className="check-in">
            <div className="icons-check">
              <FaLaptop />
            </div>
            <div className="check-in-content">
              <h4>Dedicated workspace</h4>
              <span>A room with Wi-Fi that's well-suited for working.</span>
            </div>
          </div>
        </div>

        <p className="property-description">{property.description}</p>

        <AmenitiesList amenities={amenities} />

        {/* Contact Host Bar */}
        <div className="contact-host-bottom-bar">
          <div className="contact-host-info">
            <h4>Have questions about this stay?</h4>
            <p>Send a direct message to the host before making your reservation.</p>
          </div>
          <button
            onClick={handleOpenContactModal}
            className="btn-contact-host-bottom"
            type="button"
          >
            <MessageSquare size={18} />
            <span>Contact Host</span>
          </button>
        </div>

        <section className="stay-booking-layout">
          <div className="stay-calendar">
            <h2>
              {nights > 0
                ? `${nights} ${nights === 1 ? "night" : "nights"} in ${
                    property.city || "your stay"
                  }`
                : "Select your dates"}
            </h2>

            {/* Formatted Date Range Subtitle */}
            <p className="selected-date-subtitle">
              {formatDateRangeText(checkIn, checkOut)}
            </p>

            <DatePicker
              selected={checkIn}
              onChange={([start, end]) => {
                setCheckIn(start);
                setCheckOut(end);
              }}
              startDate={checkIn}
              endDate={checkOut}
              selectsRange
              minDate={new Date()}
              monthsShown={2}
              inline
            />
          </div>

          <BookingWidget
            propertyId={id}
            price={property.price}
            checkIn={checkIn}
            checkOut={checkOut}
            onDateSelect={(inDate, outDate) => {
              setCheckIn(inDate);
              setCheckOut(outDate);
            }}
            onReserve={handleOpenCheckoutModal}
            isSubmitting={isSubmitting}
          />
        </section>

        {/* Interactive Map Section */}
        <PropertyMap
          city={property.city}
          country={property.country}
          locationName={property.name || property.title}
          latitude={property.latitude || property.lat}
          longitude={property.longitude || property.lng}
        />

        {/* Property Reviews Section */}
        <PropertyReviews propertyId={id} />
      </div>

      {/* Contact Host Modal */}
      {showContactModal && (
        <ContactHostChatModal
          property={property}
          currentUser={currentUser}
          onClose={() => setShowContactModal(false)}
        />
      )}

      {/* Frontend Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        property={property}
        checkIn={checkIn}
        checkOut={checkOut}
        nights={nights}
        totalPrice={totalPrice}
        onConfirmBooking={handleConfirmBooking}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}