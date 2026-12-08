import React from "react";

export default function PropertyMap({ city, country, locationName }) {
  const query = encodeURIComponent(`${locationName}, ${city}, ${country}`);
  const mapSrc = `https://maps.google.com/maps?q=${query}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
   <section className="property-map-section">
      <h3>Where you'll be</h3>
      <p className="property-map-location">
        {city}, {country}
      </p>

      <div className="property-map-frame">
        <iframe
          title={`Property location in ${city}, ${country}`}
          className="property-map-iframe"
          src={mapSrc}
          loading="lazy"
          allowFullScreen
        />
      </div>
   </section>
  );
}