import React from "react";
import {
  FaWifi,
  FaCar,
  FaSwimmingPool,
  FaSnowflake,
  FaTv,
  FaUtensils,
  FaDumbbell,
  FaPaw,
  FaParking,
  FaWater,
  FaHotTub,
  FaWind,
} from "react-icons/fa";

const AMENITY_ICONS = {
  wifi: FaWifi,
  "free wifi": FaWifi,
  parking: FaParking,
  "free parking": FaCar,
  pool: FaSwimmingPool,
  "swimming pool": FaSwimmingPool,
  "air conditioning": FaSnowflake,
  ac: FaSnowflake,
  tv: FaTv,
  kitchen: FaUtensils,
  gym: FaDumbbell,
  "fitness center": FaDumbbell,
  pets: FaPaw,
  "pet friendly": FaPaw,
  "sea view": FaWater,
  "ocean view": FaWater,
  "hot tub": FaHotTub,
  heating: FaWind,
};

function getAmenityIcon(name) {
  const normalizedName = String(name ?? "")
    .trim()
    .toLowerCase()
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ");

  const lookupName =
    normalizedName === "wi fi" ? "wifi" : normalizedName;

  const Icon = AMENITY_ICONS[lookupName];

  return Icon ? (
    <Icon aria-hidden="true" />
  ) : (
    <span aria-hidden="true">✓</span>
  );
}

export default function AmenitiesList({ amenities = [] }) {
  return (
    <section className="amenities-section">
      <h3>What this place offers</h3>
      {amenities.length > 0 ? (
        <ul className="amenities-list">
          {amenities.map((amenity, index) => {
            const name = typeof amenity === "string" ? amenity : amenity?.name;
            if (!name) return null;

            return (
              <li key={`${name}-${index}`} className="amenity-item">
                <span className="amenity-icon">{getAmenityIcon(name)}</span>
                <span>{name}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p>No amenities available.</p>
      )}
    </section>
  );
}