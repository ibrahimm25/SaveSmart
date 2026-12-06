import { createContext, useContext, useEffect, useState } from 'react';

export type Profile = {
  username: string;
  picture: string | null;
};

const storageKey = 'savesmart-profile';
const defaultProfile: Profile = { username: 'Savvy Saver', picture: null };

type ProfileContextValue = {
  profile: Profile;
  loadError: string | null;
  saveProfile: (profile: Profile) => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

function readProfile(): Profile {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return defaultProfile;

  let value: unknown;
  try {
    value = JSON.parse(saved);
  } catch {
    throw new Error('Your saved profile could not be read. Please clear the saved profile and try again.');
  }

  if (
    typeof value !== 'object' ||
    value === null ||
    !('username' in value) ||
    typeof value.username !== 'string' ||
    !('picture' in value) ||
    (typeof value.picture !== 'string' && value.picture !== null)
  ) {
    throw new Error('Your saved profile is invalid. Please clear the saved profile and try again.');
  }

  return { username: value.username, picture: value.picture };
}

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState(defaultProfile);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setProfile(readProfile());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Your profile could not be loaded.');
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      try {
        setProfile(readProfile());
        setLoadError(null);
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : 'Your profile could not be loaded.');
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const saveProfile = (nextProfile: Profile) => {
    localStorage.setItem(storageKey, JSON.stringify(nextProfile));
    setProfile(nextProfile);
    setLoadError(null);
  };

  return (
    <ProfileContext.Provider value={{ profile, loadError, saveProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error('useProfile must be used within a ProfileProvider.');
  return context;
}

export function profileInitials(username: string) {
  return username.trim().slice(0, 2).toUpperCase() || 'SS';
}
