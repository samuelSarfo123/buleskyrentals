import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { FaHeart } from "react-icons/fa";
import { CiHeart } from "react-icons/ci";

export default function PropertyCard({ property, isFavorite, onToggleFavorite }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const images = Array.isArray(property.images)
    ? property.images
    : typeof property.images === "string"
    ? property.images.trim().split(/\s+/).filter(Boolean)
    : [];

  const handleNext = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  // Touch & Swipe Event Handlers
  const handleTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    
    // Swipe Threshold: 50px
    if (distance > 50) {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    } else if (distance < -50) {
      setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    }

    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  return (
       <article className="guest-property-card">
      <Link to={`/properties/${property.id}`} className="property-card-link">
        <div
          className="property-image-container"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {images.length > 0 && (
            <>
              {/* Favorite Button */}
              <button
                type="button"
                className={`favorite-button ${isFavorite ? "is-favorite" : ""}`}
                aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleFavorite(property.id);
                }}
              >
                {isFavorite ? <FaHeart /> : <CiHeart />}
              </button>

              {/* Touch & Slide Image Track */}
             
             <div
                className="property-image-track"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
              >
                {images.map((img, idx) => {
                  const isNearby =
                    idx === currentIndex ||
                    idx === (currentIndex + 1) % images.length ||
                    idx === (currentIndex - 1 + images.length) % images.length;

                  return (
                <div
                      key={`${property.id}-${idx}`}
                      className="property-image-slide"
                    >
                      {isNearby && (
                        <img
                          src={img}
                          alt={`${property.name || "Property"} photo ${idx + 1}`}
                          className="property-image"
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              

              {/* Navigation Arrows */}
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    className="image-arrow image-arrow-left"
                    onClick={handlePrev}
                    aria-label="Previous photo"
                  >
                    &#10094;
                  </button>
                  <button
                    type="button"
                    className="image-arrow image-arrow-right"
                    onClick={handleNext}
                    aria-label="Next photo"
                  >
                    &#10095;
                  </button>

                  {/* Indicator Dots */}
                  <div className="image-dots">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`image-dot ${currentIndex === idx ? "active" : ""}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setCurrentIndex(idx);
                        }}
                        aria-label={`Go to photo ${idx + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </Link>

      <div className="property-info">
        <h3>{property.name?.trim()}</h3>
        <p className="country">
          {property.city}, {property.country}
        </p>
        <p className="property-price">
          ${property.price} <span>/ night</span>
        </p>
      </div>
    </article>
  );
}