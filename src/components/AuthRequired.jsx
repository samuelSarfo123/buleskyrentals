
import { useCallback, useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { supabase } from "../config/supabaseClient";

export default function AuthRequired() {
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  const checkHostAccess = useCallback(async (user) => {
    if (!user) {
      setAuthorized(false);
      setChecking(false);
      return;
    }

    setChecking(true);

    try {
      const { data, error } = await supabase
        .from("properties")
        .select("id")
        .eq("host_id", user.id)
        .limit(1);

      if (error) {
        console.error("Host authorization failed:", error);
        setAuthorized(false);
        return;
      }

      setAuthorized((data || []).length > 0);
    } catch (error) {
      console.error("Host access check failed:", error);
      setAuthorized(false);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function checkCurrentUser() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !user) {
        setAuthorized(false);
        setChecking(false);
        return;
      }

      await checkHostAccess(user);
    }

    checkCurrentUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === "SIGNED_OUT" || !session?.user) {
        setAuthorized(false);
        setChecking(false);
        return;
      }

      // Check access after authentication changes.
      if (
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED" ||
        event === "USER_UPDATED"
      ) {
        setChecking(true);

        // Defer the database request until the auth callback finishes.
        setTimeout(() => {
          if (active) {
            checkHostAccess(session.user);
          }
        }, 0);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [checkHostAccess]);

  if (checking) {
    return <p>Checking host access...</p>;
  }

  if (!authorized) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
