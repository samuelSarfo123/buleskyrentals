import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FiSearch, FiX } from "react-icons/fi";

export default function SearchHeader({ onSearch, onClose }) {
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [guests, setGuests] = useState({
    adults: 1,
    children: 0,
    infants: 0,
    pets: 0,
  });

  const totalGuests = guests.adults + guests.children + guests.infants;

  const formatDate = (date) =>
    date
      ? date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
      : null;

  const handleDateChange = (dates) => {
    const [start, end] = dates;
    setCheckIn(start);
    setCheckOut(end);
    if (start && end) setActiveDropdown(null);
  };

  const updateGuests = (type, amount) => {
    setGuests((prev) => ({
      ...prev,
      [type]: Math.max(type === "adults" ? 1 : 0, prev[type] + amount),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({
        destination: destination.trim(),
        checkIn,
        checkOut,
        guests,
      });
    }
  };

  return (
    
<div className="search-container">
  <form className="property-search-bar" onSubmit={handleSubmit}>
    {/* Destination */}
    <div className="search-field destination-field">
      <label htmlFor="header-destination">Where</label>
      <input
        id="header-destination"
        type="text"
        placeholder="Search destinations"
        value={destination}
        onChange={(e) => setDestination(e.target.value)}
        autoFocus
      />
    </div>

    {/* Dates */}
    <div className="search-field date-field">
      <label>When</label>
      <button
        type="button"
        className="dropdown-trigger"
        aria-expanded={activeDropdown === "dates"}
        onClick={() =>
          setActiveDropdown(
            activeDropdown === "dates" ? null : "dates"
          )
        }
      >
        {checkIn && checkOut
          ? `${formatDate(checkIn)} – ${formatDate(checkOut)}`
          : checkIn
          ? `${formatDate(checkIn)} – Departure`
          : "Add dates"}
      </button>

      {activeDropdown === "dates" && (
        <div className="search-dropdown date-dropdown">
          <div className="dropdown-heading">
            <h3>When's your trip?</h3>
            <p>Select your arrival and departure dates.</p>
          </div>

          <DatePicker
            selected={checkIn}
            onChange={handleDateChange}
            startDate={checkIn}
            endDate={checkOut}
            selectsRange
            minDate={new Date()}
            monthsShown={2}
            inline
          />

          <button
            type="button"
            className="dropdown-done"
            onClick={() => setActiveDropdown(null)}
          >
            Done
          </button>
        </div>
      )}
    </div>

    {/* Guests */}
    <div className="search-field guests-field">
      <label>Who</label>
      <button
        type="button"
        className="dropdown-trigger"
        aria-expanded={activeDropdown === "guests"}
        onClick={() =>
          setActiveDropdown(
            activeDropdown === "guests" ? null : "guests"
          )
        }
      >
        {totalGuests} guest{totalGuests !== 1 ? "s" : ""}
        {guests.pets > 0
          ? `, ${guests.pets} pet${guests.pets !== 1 ? "s" : ""}`
          : ""}
      </button>

      {activeDropdown === "guests" && (
        <div className="search-dropdown guests-dropdown">
          <div className="dropdown-heading">
            <h3>Who's coming?</h3>
            <p>Choose who's staying at your property.</p>
          </div>

          {[
            { key: "adults", title: "Adults", desc: "Ages 13 or above" },
            { key: "children", title: "Children", desc: "Ages 2–12" },
            { key: "infants", title: "Infants", desc: "Under 2" },
            { key: "pets", title: "Pets", desc: "Bringing a pet?" },
          ].map((item) => (
            <div className="guest-row" key={item.key}>
              <div className="guest-description">
                <strong>{item.title}</strong>
                <span>{item.desc}</span>
              </div>

              <div className="guest-counter">
                <button
                  type="button"
                  aria-label={`Decrease ${item.title.toLowerCase()}`}
                  disabled={
                    guests[item.key] <=
                    (item.key === "adults" ? 1 : 0)
                  }
                  onClick={() => updateGuests(item.key, -1)}
                >
                  −
                </button>

                <span>{guests[item.key]}</span>

                <button
                  type="button"
                  aria-label={`Increase ${item.title.toLowerCase()}`}
                  onClick={() => updateGuests(item.key, 1)}
                >
                  +
                </button>
              </div>
            </div>
          ))}

          <button
            type="button"
            className="dropdown-done"
            onClick={() => setActiveDropdown(null)}
          >
            Done
          </button>
        </div>
      )}
    </div>

    {/* Search and Close */}
    <div className="search-action-group">
      <button type="submit" className="search-submit-btn">
        <span>Search</span>
      </button>

      {onClose && (
        <button
          type="button"
          className="search-close-btn"
          onClick={onClose}
          aria-label="Close search panel"
        >
          <FiX />
        </button>
      )}
    </div>
  </form>
</div>

  );
}