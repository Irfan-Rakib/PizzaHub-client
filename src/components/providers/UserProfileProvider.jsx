"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useSession } from "@/lib/auth-client";
import { clearCachedToken, getCurrentUserFromApi } from "@/lib/api";

const UserProfileContext = createContext({
  session: null,
  profile: null,
  loading: true,
  refreshProfile: async () => null,
  setProfile: () => {},
});

/**
 * Syncs Better Auth session state with the live authoritative user profile
 * from Express (`GET /api/users/me`), so role, premium status, and profile
 * updates are always accurate without logging out/in.
 */
export function UserProfileProvider({ children }) {
  const { data: session, isPending: sessionPending } = useSession();
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const sessionUserId = session?.user?.id || null;

  const refreshProfile = useCallback(async () => {
    if (!sessionUserId) {
      clearCachedToken();
      setProfile(null);
      return null;
    }

    setProfileLoading(true);
    try {
      const fresh = await getCurrentUserFromApi();
      setProfile(fresh);
      return fresh;
    } catch {
      // Fallback gracefully to basic Better Auth session data for display only
      // (all authorization decisions still happen strictly in Express).
      return null;
    } finally {
      setProfileLoading(false);
    }
  }, [sessionUserId]);

  useEffect(() => {
    if (sessionPending) return;
    let active = true;

    if (!sessionUserId) {
      clearCachedToken();
      queueMicrotask(() => {
        if (!active) return;
        setProfile(null);
        setProfileLoading(false);
      });
      return () => {
        active = false;
      };
    }

    getCurrentUserFromApi()
      .then((fresh) => {
        if (active) setProfile(fresh);
      })
      .catch(() => {
        // Display falls back to session user; Express remains authoritative.
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sessionPending, sessionUserId]);

  const loading = sessionPending || (Boolean(sessionUserId) && profileLoading && !profile);

  return (
    <UserProfileContext.Provider
      value={{
        session,
        profile: profile || (session?.user ? {
          id: session.user.id,
          name: session.user.name,
          email: session.user.email,
          image: session.user.image || null,
          role: session.user.role || "user",
          premium: Boolean(session.user.premium),
        } : null),
        loading,
        refreshProfile,
        setProfile,
      }}
    >
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  return useContext(UserProfileContext);
}
