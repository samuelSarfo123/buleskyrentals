import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { IoHomeOutline } from "react-icons/io5";
import { FiSearch, FiGlobe, FiMenu, FiUser } from "react-icons/fi";
import { FaSuitcaseRolling, FaRegHeart } from "react-icons/fa6";
import SearchHeader from "./SearchHeader";
import Login from "../pages/properties/Login";
import { supabase } from "../config/supabaseClient"; 

export default function Header({ onSearchSubmit, activeType, onSelectCategory }) {
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [loginMessage, setLoginMessage] = useState("");
  // 1. Declare the 'user' state variable (Fixes Uncaught ReferenceError)
  const [user, setUser] = useState(null);

  // 2. Fetch current session and subscribe to auth state changes
  useEffect(() => {
    // Get current logged-in user on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for real-time auth changes (Login, Logout, Sign Up)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handlePerformSearch = (searchData) => {
  const params = new URLSearchParams();
  const destination = searchData.destination.trim();

  if (destination) {
    params.set("destination", destination);
  }

  navigate({
    pathname: "/",
    search: params.toString() ? `?${params.toString()}` : "",
  });

  setIsSearchExpanded(false);
};
 

const handleOpenLogin = () => {
  setIsUserMenuOpen(false);
  setLoginMessage("");
  setIsLoginOpen(true);
};
  // 3. Handle Logout
  const handleLogout = async () => {
    await supabase.auth.signOut();
     const { error } = await supabase.auth.signOut();
       if (error) {
      console.error("Logout failed:", error.message);
      return;
  }
    setIsUserMenuOpen(false);
    setIsLoginOpen(false);
    setLoginMessage("");
    navigate("/", { replace: true });
  };

  return (
    <>
      <header className="site-header">
        <div className="header-top-bar">
          {/* 1. Brand Logo */}
          <Link className="site-logo" to="/">
            <IoHomeOutline className="logo-icon" />
            <h2>
              <span>BlueSky</span>Rentals
            </h2>
          </Link>

          {/* 2. Center Search/Category Nav */}
          <div className="header-center">
           
              <button
                type="button"
                className="search-pill-button"
                onClick={() => setIsSearchExpanded(true)}
              >
                <span className="pill-segment bold">Anywhere</span>
                <span className="pill-divider" />
                <span className="pill-segment bold">Any week</span>
                <span className="pill-divider" />
                <span className="pill-segment light">Add guests</span>
                <div className="search-icon-circle">
                  <FiSearch />
                </div>
              </button>
          
          </div>

          {/* 3. Right Menu */}
          <div className="header-right">
           <button
              type="button"
              className="host-link"
              aria-label="Become a Host"
              onClick={async () => {
                setIsUserMenuOpen(false);

                const {
                  data: { user },
                  error,
                } = await supabase.auth.getUser();

                if (error || !user) {
                  setLoginMessage("Please log in to access the host dashboard.");
                  setIsLoginOpen(true);
                  return;
                }

                navigate("/host");
              }}
            >
              <span className="host-label-full">Become a Host</span>
              <span className="host-label-mobile">Host</span>
            </button>
              
            <button
              type="button"
              className="host-link"
              aria-label="Try host demo"
              onClick={async () => {
                setIsUserMenuOpen(false);

                const { error } = await supabase.auth.signInWithPassword({
                  email: import.meta.env.VITE_DEMO_HOST_EMAIL,
                  password: import.meta.env.VITE_DEMO_HOST_PASSWORD,
                });

                if (error) {
                  window.alert("The host demo is temporarily unavailable. Please try again.");
                  return;
                }

                navigate("/host");
              }}
            >
              <span className="host-label-full">Try host demo</span>
              <span className="host-label-mobile">Host demo</span>
            </button>


            <div className="user-menu-wrapper">
              <button
                type="button"
                className="user-menu-button"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                aria-expanded={isUserMenuOpen}
              >
                <FiMenu className="menu-hamburger" />
                <div className="user-avatar">
                  <FiUser />
                </div>
              </button>

              {/* User Dropdown */}
              {isUserMenuOpen && (
                <div className="user-dropdown-menu">
                  {user ? (
                    <>
                      <div className="user-profile-info">
                        <span>Signed in as</span>
                        <strong>{user.email}</strong>
                      </div>
                      <div className="menu-divider" />
                      <Link to="/favorites" onClick={() => setIsUserMenuOpen(false)}>
                        <FaRegHeart className="wishlist" /> Wishlist
                      </Link>
                      <Link to="/trips" onClick={() => setIsUserMenuOpen(false)}>
                        <FaSuitcaseRolling className="menu-icon" /> My Trips
                      </Link>
                      <Link to="/dashboard" onClick={() => setIsUserMenuOpen(false)}>
                        My Bookings
                      </Link>
                      <div className="menu-divider" />
                      <button
                        type="button"
                        className="dropdown-action-btn"
                        onClick={handleLogout}
                      >
                        Log out
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="dropdown-action-btn"
                        onClick={handleOpenLogin}
                      >
                      <strong>Log in / Sign up</strong>
                       </button>
                          <Link to="/favorites" onClick={() =>  setIsUserMenuOpen(false)}>
                            <FaRegHeart className="wishlist" /> Wishlist
                          </Link>
                        <div className="menu-divider" />
                         <Link to="/trips" onClick={() => setIsUserMenuOpen(false)}>
                       <FaSuitcaseRolling className="menu-icon" /> My Trips
                     </Link>
                           <Link to="/dashboard" onClick={() => setIsUserMenuOpen(false)}>
                        My Bookings
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Expanded Search Overlay */}
        {isSearchExpanded && (
          <div className="header-search-overlay">
            <SearchHeader
              onSearch={handlePerformSearch}
              onClose={() => setIsSearchExpanded(false)}
            />
          </div>
        )}
      </header>

      {/* Login Modal */}
      <Login
        isOpen={isLoginOpen}
        onClose={() => {
          setIsLoginOpen(false);
          setLoginMessage("");
        }}
        message={loginMessage}
      />
      </>
  );
}