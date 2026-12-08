
import React, { useState, useEffect } from "react";
import { supabase } from "../../config/supabaseClient"; // adjust path as needed (e.g., ../config/supabaseClient)

import { FaGoogle, FaTimes } from "react-icons/fa";


export default function Login({ isOpen, onClose, message  }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
  if (isOpen) {
    setErrorMessage("");
    setSuccessMessage("");
  }
}, [isOpen]);

  if (!isOpen) return null;
   
const resetMessages = () => {
  setErrorMessage("");
  setSuccessMessage("");
 };

  const switchMode = () => {
    setIsSignUp((prev) => !prev);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (isSignUp) {
        // Manual Sign Up
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        setSuccessMessage("Logged in successfully!");
            setTimeout(() => {
              onClose();
              window.location.reload(); // Ensures header re-syncs state immediately
            }, 500);

        // Check if account already existed
        if (data?.user?.identities?.length === 0) {
          setErrorMessage("An account with this email already exists. Try logging in.");
        } else {
          setSuccessMessage("Account created successfully!");
          setTimeout(() => {
            onClose();
          }, 1200);
        }
      } else {
        // Manual Log In
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        setSuccessMessage("Logged in successfully!");
        setTimeout(() => {
          onClose();
        }, 1000);
      }
   } catch (err) {
  if (err.code === "invalid_credentials") {
    setErrorMessage(
      "The email or password is incorrect. Please check your details and try again."
    );
  } else {
    setErrorMessage(
      err.message || "Something went wrong. Please try again."
    );
  }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) throw error;
    } catch (err) {
      setErrorMessage(err.message || "Could not connect to Google authentication.");
      setLoading(false);
    }
  };

  return (
   
<div className="auth-modal-overlay" onClick={onClose}>
  <div
    className="auth-modal-card"
    onClick={(e) => e.stopPropagation()}
  >
    <button
      type="button"
      className="auth-modal-close"
      onClick={onClose}
    >
      <FaTimes />
    </button>

    <div className="auth-modal-header">
      <h2>{isSignUp ? "Create an Account" : "Welcome Back"}</h2>
      <p>
        {isSignUp
          ? "Sign up to save favorites and manage your bookings."
          : "Log in to access your stays and wishlist."}
      </p>
    </div>

    {/* Message passed from the Header */}
    {message && (
      <div className="auth-alert error" role="alert">
        {message}
      </div>
    )}

    {errorMessage && (
      <div className="auth-alert error" role="alert">
        {errorMessage}
      </div>
    )}

    {successMessage && (
      <div className="auth-alert success" role="status">
        {successMessage}
      </div>
    )}

    <button
      type="button"
      className="google-auth-btn"
      onClick={handleGoogleAuth}
      disabled={loading}
    >
      <FaGoogle className="google-icon" />
      <span>Continue with Google</span>
    </button>

    <div className="auth-divider">
      <span>OR</span>
    </div>

    <form onSubmit={handleSubmit} className="auth-form">
      <div className="form-group">
        <label htmlFor="login-email">Email Address</label>
        <input
          id="login-email"
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
      </div>

      <button
        type="submit"
        className="auth-submit-btn"
        disabled={loading}
      >
        {loading
          ? "Processing..."
          : isSignUp
            ? "Sign Up"
            : "Log In"}
      </button>
    </form>

    <div className="auth-modal-footer">
      <p>
        {isSignUp
          ? "Already have an account?"
          : "Don't have an account?"}{" "}
        <button
          type="button"
          className="toggle-auth-btn"
          onClick={switchMode}
        >
          {isSignUp ? "Log In" : "Sign Up"}
        </button>
      </p>
    </div>
  </div>
</div>

  );
}