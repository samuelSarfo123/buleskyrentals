import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { supabase } from "../../config/supabaseClient";

export default function HostProfile(props) {
  const navigate = useNavigate();
  const context = useOutletContext() || {};
  const showToast = props.showToast || context.showToast;

  const [user, setUser] = useState(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user) {
          navigate("/login", { replace: true });
          return;
        }

        setUser(user);
        setFullName(user.user_metadata?.full_name || "");
        setPhone(user.user_metadata?.phone || "");
      } catch (err) {
        setError(err.message || "Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  async function handleSave(event) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const { data, error: updateError } = await supabase.auth.updateUser({
        data: {
          full_name: fullName.trim(),
          phone: phone.trim(),
        },
      });

      if (updateError) throw updateError;

      setUser(data.user);
      const successMsg = "Your profile has been updated successfully.";
      setMessage(successMsg);
      showToast?.(successMsg, "success");
    } catch (err) {
      const errorMsg = err.message || "Unable to save your profile.";
      setError(errorMsg);
      showToast?.(errorMsg, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    setError("");

    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      setError(signOutError.message);
      showToast?.(signOutError.message, "error");
      return;
    }

    navigate("/login", { replace: true });
  }

  if (loading) {
    return (
      <div className="host-profile-page">
        <p className="host-profile-muted">Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="host-profile-page">
        <p className="host-profile-error">{error || "Please sign in to view your profile."}</p>
      </div>
    );
  }

  const avatarInitial = fullName.trim()
    ? fullName.trim().charAt(0).toUpperCase()
    : user.email?.charAt(0).toUpperCase() || "H";

  return (
    <div className="host-profile-page">
      <div className="host-profile-heading">
        <div>
          <p className="host-profile-eyebrow">YOUR ACCOUNT</p>
          <h1>Host profile</h1>
          <p>Manage your personal information and account details.</p>
        </div>

        <div className="host-profile-avatar">{avatarInitial}</div>
      </div>

      <section className="host-profile-card">
        <h2>Personal information</h2>
        <p className="host-profile-muted">
          Keep your host contact information up to date.
        </p>

        <form onSubmit={handleSave} className="host-profile-form">
          <label htmlFor="host-full-name">Full name</label>
          <input
            id="host-full-name"
            type="text"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Enter your full name"
            autoComplete="name"
          />

          <label htmlFor="host-email">Email address</label>
          <input
            id="host-email"
            type="email"
            value={user.email || ""}
            readOnly
            className="input-readonly"
          />
          <small>Your email is managed by your sign-in account.</small>

          <label htmlFor="host-phone">Phone number</label>
          <input
            id="host-phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Enter your phone number"
            autoComplete="tel"
          />

          {message && (
            <p className="host-profile-success" role="status">
              {message}
            </p>
          )}

          {error && (
            <p className="host-profile-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </section>

      <section className="host-profile-card host-profile-account">
        <div>
          <h2>Account security</h2>
          <p className="host-profile-muted">
            Sign out of your BlueSky Rentals account on this device.
          </p>
        </div>

        <button
          type="button"
          className="host-profile-signout"
          onClick={handleSignOut}
        >
          Sign out
        </button>
      </section>
    </div>
  );
}