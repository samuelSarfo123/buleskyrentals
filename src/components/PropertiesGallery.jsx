import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";

export default function PropertiesGallery({ images = [], propertyName = "Property" }) {
  const [selectedIndex, setSelectedIndex] = useState(null);

  // Normalize image source format cleanly
  const galleryImages = Array.isArray(images) ? images : [];

  const openViewer = (index) => {
    setSelectedIndex(index);
    document.body.style.overflow = "hidden"; // Prevent page background scrolling
  };

  const closeViewer = () => {
    setSelectedIndex(null);
    document.body.style.overflow = ""; // Restore background scrolling
  };

  const showNext = (e) => {
    if (e) e.stopPropagation();
    setSelectedIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const showPrev = (e) => {
    if (e) e.stopPropagation();
    setSelectedIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  // Enable keyboard navigation (Arrow keys + Escape to exit)
  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") showNext();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "Escape") closeViewer();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, galleryImages.length]);

  if (galleryImages.length === 0) {
    return <div className="image-placeholder">No photos available</div>;
  }

  return (
    <>
      {/* Property Details Photo Grid Layout */}
     <div className="property-gallery-grid">
  {galleryImages.slice(0, 5).map((img, idx) => (
    <div
      key={idx}
      className={`gallery-item gallery-item-${idx + 1}`}
      onClick={() => openViewer(idx)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openViewer(idx);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`View photo ${idx + 1} of ${propertyName}`}
    >
      <img
        src={img}
        alt={`${propertyName} photo ${idx + 1}`}
        loading={idx === 0 ? "eager" : "lazy"}
        fetchPriority={idx === 0 ? "high" : "auto"}
        decoding="async"
      />

      {idx === 4 && galleryImages.length > 5 && (
        <div className="gallery-more-overlay">
          <span>+{galleryImages.length - 5} photos</span>
        </div>
      )}
    </div>
  ))}
</div>

      {/* Professional Full-Screen Lightbox Modal */}
      {selectedIndex !== null &&
        createPortal(
          <div className="gallery-lightbox-overlay" onClick={closeViewer}>
            <div className="gallery-lightbox-container" onClick={(e) => e.stopPropagation()}>
              
              {/* Top Navigation Bar */}
              <div className="gallery-lightbox-header">
                <div className="gallery-lightbox-info">
                  <h3>{propertyName}</h3>
                  <span>
                    Photo {selectedIndex + 1} of {galleryImages.length}
                  </span>
                </div>

                <button
                  type="button"
                  className="gallery-lightbox-close"
                  onClick={closeViewer}
                  aria-label="Close photo viewer"
                >
                  &times;
                </button>
              </div>

              {/* Main Photo View with Left/Right Arrows */}
              <div className="gallery-lightbox-stage">
                {galleryImages.length > 1 && (
                  <button
                    type="button"
                    className="gallery-arrow gallery-arrow-prev"
                    onClick={showPrev}
                    aria-label="Previous image"
                  >
                    &#10094;
                  </button>
                )}

                <div className="gallery-lightbox-wrapper">
                  <img
                    src={galleryImages[selectedIndex]}
                    alt={`${propertyName} photo ${selectedIndex + 1}`}
                    className="gallery-lightbox-img"
                  />
                </div>

                {galleryImages.length > 1 && (
                  <button
                    type="button"
                    className="gallery-arrow gallery-arrow-next"
                    onClick={showNext}
                    aria-label="Next image"
                  >
                    &#10095;
                  </button>
                )}
              </div>

              {/* Interactive Thumbnail Strip */}
              {galleryImages.length > 1 && (
                <div className="gallery-lightbox-strip">
                  {galleryImages.map((imgUrl, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`gallery-thumb ${i === selectedIndex ? "active" : ""}`}
                      onClick={() => setSelectedIndex(i)}
                    >
                      <img src={imgUrl} alt={`Thumbnail ${i + 1}`} />
                    </button>
                  ))}
                </div>
              )}

            </div>
          </div>,
          document.body
        )}
    </>
  );
}