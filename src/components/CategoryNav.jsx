import React from "react";
import { FaHome, FaBuilding, FaCity } from "react-icons/fa";

const CATEGORIES = [
  { name: "Homes", value: "homes", icon: FaHome },
  { name: "Apartments", value: "apartments", icon: FaBuilding },
  { name: "Townhouses", value: "townhouses", icon: FaCity },
];

export default function CategoryNav({ activeType, onSelectCategory }) {
  const activeStyles = { color: "#222", borderBottom: "2px solid #222" };

  return (
    <div className="property-category-nav">
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isActive = activeType === cat.value;

        return (
          <button
            key={cat.value}
            type="button"
            className={`category-link ${isActive ? "selected" : ""}`}
            style={isActive ? activeStyles : undefined}
            onClick={() => onSelectCategory(isActive ? null : cat.value)}
          >
            <Icon className="category-icon" />
            <span>{cat.name}</span>
          </button>
        );
      })}

      {activeType && (
        <button
          type="button"
          className="clear-filters"
          onClick={() => onSelectCategory(null)}
        >
          Clear filter
        </button>
      )}
    </div>
  );
}