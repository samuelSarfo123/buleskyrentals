import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import CategoryNav from "../../components/CategoryNav";
import PropertyCard from "../../components/PropertyCard";
import HeroImage from "../../assets/images/hero-image.png";
import { supabase } from "../../config/supabaseClient";

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const typeFilter = searchParams.get("type");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [properties, setProperties] = useState([]);
  const searchDestination =
  (searchParams.get("destination") || "").trim();

  useEffect(() => {
    async function loadProperties() {
      try {
        const { data, error } = await supabase
          .from("properties")
          .select("*")
          .eq("status", "Active")
          .order("created_at", { ascending: false });
           if (error) throw error;

          setProperties(data || []);
          setLoadError("");
        } catch (error) {
          console.error("Error fetching properties:", error);
          setLoadError("Could not load properties. Please refresh to try again.");
        } finally {
          setLoading(false);
        }
      
    }

    loadProperties();

    const channel = supabase
      .channel("public:properties")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "properties" },
        () => {
          loadProperties();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleFilterChange = (key, value) => {
    setSearchParams((prevParams) => {
      const nextParams = new URLSearchParams(prevParams);
      if (value === null) {
        nextParams.delete(key);
      } else {
        nextParams.set(key, value);
      }
      return nextParams;
    });
  };

  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  });

  const toggleFavorite = (propertyId) => {
    setFavorites((prev) => {
      const updated = prev.includes(propertyId)
        ? prev.filter((id) => id !== propertyId)
        : [...prev, propertyId];

      localStorage.setItem("favorites", JSON.stringify(updated));
      return updated;
    });
  };

  const normalizeType = (type) => type?.trim().toLowerCase().replace(/s$/, "");

  const displayedProperties = properties.filter((property) => {
    const matchesType =
      !typeFilter ||
      normalizeType(property.type) === normalizeType(typeFilter);

    const searchableText = [
      property.name || property.title,
      property.city,
      property.country,
      property.location || property.Location,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesDestination =
      !searchDestination ||
      searchableText.includes(searchDestination.toLowerCase());

    return matchesType && matchesDestination;
  });

  const groupedProperties = (displayedProperties ?? []).reduce(
  (groups, property) => {
    const cityKey = String(property.city || "")
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();

    const cityLabel = cityKey
      ? cityKey.replace(/\b\w/g, (letter) => letter.toUpperCase())
      : "Other destinations";

    if (!groups[cityLabel]) {
      groups[cityLabel] = [];
    }

    groups[cityLabel].push(property);

    return groups;
  },
  {}
);

  return (
    <section className="home-page">
      <div className="hero-content">
        <div className="hero-text">
          <h1>
            Find your perfect place to <span>stay</span>
          </h1>
          <p>
            Discover beautiful properties for your next getaway, wherever life takes you.
          </p>
        </div>
        <img
          src={HeroImage}
          alt="Modern glass building"
          className="hero-image"
           loading="eager"
          fetchPriority="high"
        />
      </div>


      {loading ? (
      <div className="home-loading" role="status" aria-live="polite">
        <span className="home-loading-spinner" aria-hidden="true" />
        <h2>Finding your next getaway</h2>
        <p>Loading places you’ll love to stay.</p>
      </div>
    ) : loadError ? (
      <div className="home-load-error" role="alert">
        <h2>We couldn’t load your stays</h2>
        <p>{loadError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </div>
    ) : (
       <>
      <CategoryNav
        activeType={typeFilter}
        onSelectCategory={(val) => handleFilterChange("type", val)}
      />
      
      <section className="city-sections">
        {Object.keys(groupedProperties).length > 0 ? (
          Object.entries(groupedProperties).map(([city, cityProperties]) => (
            <div className="city-section" key={city}>
              <h2>Explore stays in {city}</h2>
              <div className="properties-grid">
                {cityProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    isFavorite={favorites.includes(property.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="no-results">
            <h3>No properties found matching your search.</h3>
              <button
                type="button"
                className="clear-search"
                onClick={() => setSearchParams({})}
              >
                Clear all filters
              </button>
          </div>
          
        )}
      </section>
      </>
    )}
    </section>
  );
}