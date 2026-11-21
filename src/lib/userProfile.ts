import * as React from "react";

export interface UserProfile {
  name: string;
  email: string;
  title: string;
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: "Alex Developer",
  email: "alex@freelanceflow.dev",
  title: "Solo Freelancer",
};

const STORAGE_KEY = "freelanceflow_user_profile";
const EVENT_KEY = "freelanceflow_user_profile_updated";

export function getInitials(name?: string): string {
  if (!name || !name.trim()) return "AD";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getUserProfile(): UserProfile {
  if (typeof window === "undefined") {
    return DEFAULT_USER_PROFILE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_USER_PROFILE;
    const parsed = JSON.parse(raw);
    return {
      name: parsed.name?.trim() || DEFAULT_USER_PROFILE.name,
      email: parsed.email?.trim() || DEFAULT_USER_PROFILE.email,
      title: parsed.title?.trim() || DEFAULT_USER_PROFILE.title,
    };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

export function saveUserProfile(profile: UserProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    window.dispatchEvent(new CustomEvent(EVENT_KEY, { detail: profile }));
  } catch {}
}

export function useUserProfile() {
  const [profile, setProfile] = React.useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setProfile(getUserProfile());
    setMounted(true);

    const handleProfileUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<UserProfile>;
      if (customEvent.detail) {
        setProfile(customEvent.detail);
      } else {
        setProfile(getUserProfile());
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setProfile(getUserProfile());
      }
    };

    window.addEventListener(EVENT_KEY, handleProfileUpdate);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(EVENT_KEY, handleProfileUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const updateProfile = React.useCallback((updates: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next: UserProfile = {
        name: updates.name !== undefined ? updates.name : prev.name,
        email: updates.email !== undefined ? updates.email : prev.email,
        title: updates.title !== undefined ? updates.title : prev.title,
      };
      saveUserProfile(next);
      return next;
    });
  }, []);

  const initials = React.useMemo(() => getInitials(profile.name), [profile.name]);

  return {
    profile,
    updateProfile,
    initials,
    mounted,
  };
}
