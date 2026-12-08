import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PropertyCard from "../../components/PropertyCard";
import { supabase } from "../../config/supabaseClient"; // Ensure this points to your Supabase client setup

export default function Favorites() {
  const [favoriteProperties, setFavoriteProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState(() => {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    async function loadFavorites() {
      // If there are no saved IDs, don't query Supabase
      if (!favoriteIds || favoriteIds.length === 0) {
        setFavoriteProperties([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Fetch ONLY properties matching the favorite string IDs
        const { data, error } = await supabase
          .from("properties")
          .select("*")
          .in("id", favoriteIds);

        if (error) throw error;

        setFavoriteProperties(data || []);
      } catch (err) {
        console.error("Error loading favorite properties from Supabase:", err);
      } finally {
        setLoading(false);
      }
    }

    loadFavorites();
  }, [favoriteIds]);

  const toggleFavorite = (propertyId) => {
    const updatedIds = favoriteIds.filter((id) => id !== propertyId);
    setFavoriteIds(updatedIds);
    localStorage.setItem("favorites", JSON.stringify(updatedIds));
  };

  if (loading) {
    return (
      <div className="favorites-container loading">
        <h2>Loading your saved places...</h2>
      </div>
    );
  }

  return (
    <div className="favorites-container">
      <header className="favorites-header">
        <h1>Wishlist & Saved Stays</h1>
        <p>Your saved properties for future trips and inspiration.</p>
      </header>

      {favoriteProperties.length === 0 ? (
        <div className="empty-favorites">
          <h3>Your wishlist is empty</h3>
          <p>Click the heart icon on any property to save it for later.</p>
          <Link to="/" className="link-button">
            Explore Stays
          </Link>
        </div>
      ) : (
        <div className="properties-grid">
          {favoriteProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              isFavorite={true}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}